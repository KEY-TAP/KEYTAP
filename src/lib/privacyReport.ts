import "server-only";
import writeXlsxFile from "write-excel-file/node";
import { supabaseAdmin } from "@/lib/supabaseAdmin";

/**
 * 월간 개인정보 점검 보고서 (매월 1일 Vercel Cron → /api/cron/privacy-report)
 *
 * - 관리자 접근 기록 점검: 개인정보의 안전성 확보조치 기준 제8조 (월 1회 이상)
 * - 파기 관리대장: DB 함수 purge_expired_personal_data()가 매일 기록한 파기 내역
 * - 엑셀로 만들어 개인정보 보호책임자(keytapteam@gmail.com)에게 메일 발송 후 발송 이력 저장
 *
 * 자동화는 "찾아서 보여주기"까지. 메일을 받은 사람이 이상 징후 시트를 확인하는 것이 점검.
 */

const REPORT_RECIPIENT = "keytapteam@gmail.com";
// 도메인 인증 전에는 Resend 기본 발신 주소로만 발송 가능 (가입한 메일 주소로만 수신)
const REPORT_SENDER = "Keytap 개인정보 점검 <onboarding@resend.dev>";

const KST_OFFSET_MS = 9 * 60 * 60 * 1000;
const PAGE_SIZE = 1000;
// 하루에 이 건수 이상 회원을 삭제하면 이상 징후로 표시
const BULK_DELETE_THRESHOLD = 3;
// 이 시간대(한국 시간) 접근은 심야 접근으로 표시: 0시 이상 6시 미만
const NIGHT_START_HOUR = 0;
const NIGHT_END_HOUR = 6;

const ACTION_LABELS: Record<string, string> = {
  view_users: "회원 목록 조회",
  change_role: "회원 유형 변경",
  delete_user: "회원 삭제",
};

type AdminAccessLog = {
  id: number;
  admin_id: string;
  action: string;
  target: string | null;
  detail: string | null;
  ip: string | null;
  accessed_at: string;
};

type PurgeLog = {
  id: number;
  target: string;
  reason: string;
  method: string;
  deleted_count: number;
  purged_at: string;
};

type Anomaly = {
  type: string;
  accessedAt: string;
  adminLabel: string;
  description: string;
};

export type ReportPeriod = {
  // "2026-11"
  label: string;
  // 기간 시작·끝 (UTC ISO, 끝은 포함하지 않음)
  startIso: string;
  endIso: string;
};

// 한국 시간 기준 월 → 기간. month를 주지 않으면 지난달
export function getReportPeriod(month?: string | null): ReportPeriod {
  let year: number;
  let monthIndex: number;

  if (month && /^\d{4}-(0[1-9]|1[0-2])$/.test(month)) {
    year = Number(month.slice(0, 4));
    monthIndex = Number(month.slice(5, 7)) - 1;
  } else {
    const nowKst = new Date(Date.now() + KST_OFFSET_MS);
    year = nowKst.getUTCFullYear();
    monthIndex = nowKst.getUTCMonth() - 1;
  }

  const start = new Date(Date.UTC(year, monthIndex, 1) - KST_OFFSET_MS);
  const end = new Date(Date.UTC(year, monthIndex + 1, 1) - KST_OFFSET_MS);
  const labelDate = new Date(start.getTime() + KST_OFFSET_MS);
  const label = `${labelDate.getUTCFullYear()}-${String(labelDate.getUTCMonth() + 1).padStart(2, "0")}`;

  return { label, startIso: start.toISOString(), endIso: end.toISOString() };
}

// DB 시간(UTC) → 한국 시간 "2026-11-18 14:05:09"
const toKstDateTime = (iso: string) =>
  new Date(new Date(iso).getTime() + KST_OFFSET_MS).toISOString().replace("T", " ").slice(0, 19);

const toKstHour = (iso: string) => new Date(new Date(iso).getTime() + KST_OFFSET_MS).getUTCHours();

async function fetchAllRows<Row>(
  table: "admin_access_logs" | "privacy_purge_logs",
  timeColumn: "accessed_at" | "purged_at",
  period: ReportPeriod,
): Promise<Row[]> {
  const rows: Row[] = [];

  for (let from = 0; ; from += PAGE_SIZE) {
    const { data, error } = await supabaseAdmin
      .from(table)
      .select("*")
      .gte(timeColumn, period.startIso)
      .lt(timeColumn, period.endIso)
      .order(timeColumn, { ascending: true })
      .range(from, from + PAGE_SIZE - 1);

    if (error) throw new Error(`${table} 조회 실패: ${error.message}`);

    rows.push(...((data ?? []) as Row[]));

    if (!data || data.length < PAGE_SIZE) break;
  }

  return rows;
}

// 관리자 아이디 → "이메일 (회원 유형)" 표시용, 현재 관리자 목록
async function fetchAdminInfo(adminIds: string[]) {
  const { data: adminRows, error } = await supabaseAdmin
    .from("users")
    .select("user_id, user_role")
    .in("user_role", ["admin", "super_admin"]);

  if (error) throw new Error(`관리자 목록 조회 실패: ${error.message}`);

  const currentAdminRoles = new Map<string, string>(
    (adminRows ?? []).map((row: { user_id: string; user_role: string }) => [row.user_id, row.user_role]),
  );

  const labels = new Map<string, string>();

  await Promise.all(
    [...new Set(adminIds)].map(async (adminId) => {
      const { data } = await supabaseAdmin.auth.admin.getUserById(adminId);
      const email = data.user?.email ?? "(삭제된 계정)";
      const role = currentAdminRoles.get(adminId);

      labels.set(adminId, role ? `${email} (${role})` : `${email} (현재 관리자 아님)`);
    }),
  );

  return { currentAdminRoles, labels };
}

function findAnomalies(
  logs: AdminAccessLog[],
  currentAdminRoles: Map<string, string>,
  labels: Map<string, string>,
): Anomaly[] {
  const anomalies: Anomaly[] = [];
  const labelOf = (adminId: string) => labels.get(adminId) ?? adminId;

  // 1. 현재 관리자가 아닌 계정의 접근
  for (const log of logs) {
    if (!currentAdminRoles.has(log.admin_id)) {
      anomalies.push({
        type: "현재 관리자가 아닌 계정의 접근",
        accessedAt: log.accessed_at,
        adminLabel: labelOf(log.admin_id),
        description: `${ACTION_LABELS[log.action] ?? log.action} — 권한이 해제됐거나 삭제된 계정인지 확인`,
      });
    }
  }

  // 2. 심야 접근
  for (const log of logs) {
    const hour = toKstHour(log.accessed_at);

    if (hour >= NIGHT_START_HOUR && hour < NIGHT_END_HOUR) {
      anomalies.push({
        type: "심야 접근 (0~6시)",
        accessedAt: log.accessed_at,
        adminLabel: labelOf(log.admin_id),
        description: `${ACTION_LABELS[log.action] ?? log.action} — 본인이 한 작업인지 확인`,
      });
    }
  }

  // 3. 하루 3건 이상 회원 삭제 (관리자·날짜별)
  const deleteCounts = new Map<string, { count: number; firstAt: string; adminId: string }>();

  for (const log of logs.filter((item) => item.action === "delete_user")) {
    const key = `${log.admin_id}|${toKstDateTime(log.accessed_at).slice(0, 10)}`;
    const current = deleteCounts.get(key);

    deleteCounts.set(key, current ? { ...current, count: current.count + 1 } : { count: 1, firstAt: log.accessed_at, adminId: log.admin_id });
  }

  for (const { count, firstAt, adminId } of deleteCounts.values()) {
    if (count >= BULK_DELETE_THRESHOLD) {
      anomalies.push({
        type: `하루 ${BULK_DELETE_THRESHOLD}건 이상 회원 삭제`,
        accessedAt: firstAt,
        adminLabel: labelOf(adminId),
        description: `같은 날 ${count}건 삭제 — 삭제 사유 확인`,
      });
    }
  }

  // 4. 슈퍼관리자 지정
  for (const log of logs) {
    if (log.action === "change_role" && log.detail?.endsWith("super_admin")) {
      anomalies.push({
        type: "슈퍼관리자 지정",
        accessedAt: log.accessed_at,
        adminLabel: labelOf(log.admin_id),
        description: `대상 회원 ${log.target ?? "-"} (${log.detail}) — 승인된 지정인지 확인`,
      });
    }
  }

  return anomalies.sort((a, b) => a.accessedAt.localeCompare(b.accessedAt));
}

const header = (titles: string[]) => titles.map((value) => ({ value, fontWeight: "bold" as const }));

async function buildExcel(params: {
  period: ReportPeriod;
  logs: AdminAccessLog[];
  anomalies: Anomaly[];
  purges: PurgeLog[];
  labels: Map<string, string>;
}) {
  const { period, logs, anomalies, purges, labels } = params;

  const actionCounts = Object.keys(ACTION_LABELS).map((action) => [
    ACTION_LABELS[action],
    logs.filter((log) => log.action === action).length,
  ]);
  const purgeTotals = new Map<string, number>();

  for (const purge of purges) {
    purgeTotals.set(purge.target, (purgeTotals.get(purge.target) ?? 0) + purge.deleted_count);
  }

  const summaryRows = [
    header(["항목", "값"]),
    [{ value: "점검 기간" }, { value: `${period.label} (한국 시간 기준 1일~말일)` }],
    [{ value: "보고서 생성 일시" }, { value: toKstDateTime(new Date().toISOString()) }],
    [{ value: "관리자 접근 기록 (전체)" }, { value: logs.length }],
    ...actionCounts.map(([label, count]) => [{ value: `  - ${label}` }, { value: count as number }]),
    [{ value: "이상 징후" }, { value: anomalies.length }],
    [{ value: "파기 건수 (전체)" }, { value: purges.reduce((sum, purge) => sum + purge.deleted_count, 0) }],
    ...[...purgeTotals.entries()].map(([target, count]) => [{ value: `  - ${target}` }, { value: count }]),
    [{ value: "점검 방법" }, { value: "'이상 징후' 시트의 항목이 본인 또는 승인된 작업인지 확인하고, 이상이 있으면 해당 계정 권한을 정지하세요." }],
  ];

  const anomalyRows = [
    header(["유형", "일시 (KST)", "관리자", "내용"]),
    ...(anomalies.length > 0
      ? anomalies.map((item) => [
          { value: item.type },
          { value: toKstDateTime(item.accessedAt) },
          { value: item.adminLabel },
          { value: item.description },
        ])
      : [[{ value: "이상 징후 없음" }, { value: "" }, { value: "" }, { value: "" }]]),
  ];

  const logRows = [
    header(["일시 (KST)", "관리자", "작업", "대상 회원", "상세", "접속 IP"]),
    ...logs.map((log) => [
      { value: toKstDateTime(log.accessed_at) },
      { value: labels.get(log.admin_id) ?? log.admin_id },
      { value: ACTION_LABELS[log.action] ?? log.action },
      { value: log.target ?? "-" },
      { value: log.detail ?? "-" },
      { value: log.ip ?? "-" },
    ]),
  ];

  const purgeRows = [
    header(["파기 일시 (KST)", "파기 항목", "건수", "파기 사유", "파기 방법"]),
    ...(purges.length > 0
      ? purges.map((purge) => [
          { value: toKstDateTime(purge.purged_at) },
          { value: purge.target },
          { value: purge.deleted_count },
          { value: purge.reason },
          { value: purge.method },
        ])
      : [[{ value: "파기 내역 없음" }, { value: "" }, { value: "" }, { value: "" }, { value: "" }]]),
  ];

  return writeXlsxFile([
    { sheet: "요약", data: summaryRows, columns: [{ width: 28 }, { width: 70 }], stickyRowsCount: 1 },
    { sheet: "이상 징후", data: anomalyRows, columns: [{ width: 28 }, { width: 22 }, { width: 40 }, { width: 60 }], stickyRowsCount: 1 },
    { sheet: "관리자 접근 기록", data: logRows, columns: [{ width: 22 }, { width: 40 }, { width: 16 }, { width: 40 }, { width: 24 }, { width: 18 }], stickyRowsCount: 1 },
    { sheet: "파기 관리대장", data: purgeRows, columns: [{ width: 22 }, { width: 20 }, { width: 8 }, { width: 24 }, { width: 36 }], stickyRowsCount: 1 },
  ]).toBuffer();
}

async function sendReportEmail(params: { period: ReportPeriod; fileName: string; file: Buffer; logCount: number; anomalyCount: number; purgeCount: number }) {
  const apiKey = process.env.RESEND_API_KEY;

  if (!apiKey) throw new Error("RESEND_API_KEY 환경변수가 없습니다.");

  const { period, fileName, file, logCount, anomalyCount, purgeCount } = params;
  const anomalyText = anomalyCount > 0 ? `이상 징후 ${anomalyCount}건 — 확인 필요` : "이상 징후 없음";

  const response = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      from: REPORT_SENDER,
      to: [REPORT_RECIPIENT],
      subject: `[Keytap] ${period.label} 개인정보 점검 보고서 (${anomalyText})`,
      html: [
        `<p>${period.label} 개인정보 점검 보고서입니다.</p>`,
        "<ul>",
        `<li>관리자 접근 기록: ${logCount}건</li>`,
        `<li>이상 징후: <strong>${anomalyCount}건</strong></li>`,
        `<li>파기: ${purgeCount}건</li>`,
        "</ul>",
        "<p>첨부한 엑셀의 '이상 징후' 시트를 확인해 주세요. 본인 또는 승인된 작업이면 점검 완료입니다.</p>",
        "<p>개인정보의 안전성 확보조치 기준 제8조에 따른 월 1회 접속기록 점검 자료입니다.</p>",
      ].join(""),
      attachments: [{ filename: fileName, content: file.toString("base64") }],
    }),
  });

  if (!response.ok) {
    const body = await response.text();
    throw new Error(`메일 발송 실패 (${response.status}): ${body}`);
  }
}

export async function runPrivacyReport(month?: string | null) {
  const period = getReportPeriod(month);

  try {
    const [logs, purges] = await Promise.all([
      fetchAllRows<AdminAccessLog>("admin_access_logs", "accessed_at", period),
      fetchAllRows<PurgeLog>("privacy_purge_logs", "purged_at", period),
    ]);
    const { currentAdminRoles, labels } = await fetchAdminInfo(logs.map((log) => log.admin_id));
    const anomalies = findAnomalies(logs, currentAdminRoles, labels);
    const purgeCount = purges.reduce((sum, purge) => sum + purge.deleted_count, 0);
    const fileName = `keytap-privacy-report-${period.label}.xlsx`;
    const file = await buildExcel({ period, logs, anomalies, purges, labels });

    await sendReportEmail({ period, fileName, file, logCount: logs.length, anomalyCount: anomalies.length, purgeCount });

    await supabaseAdmin.from("privacy_report_logs").insert({
      period: period.label,
      admin_access_count: logs.length,
      anomaly_count: anomalies.length,
      purge_count: purgeCount,
      status: "sent",
    });

    return { period: period.label, adminAccessCount: logs.length, anomalyCount: anomalies.length, purgeCount };
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);

    await supabaseAdmin.from("privacy_report_logs").insert({
      period: period.label,
      admin_access_count: 0,
      anomaly_count: 0,
      purge_count: 0,
      status: "failed",
      error: message,
    });

    throw error;
  }
}
