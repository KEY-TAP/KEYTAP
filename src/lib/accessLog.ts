import "server-only";
import { supabaseAdmin } from "@/lib/supabaseAdmin";

/**
 * 접속 기록 저장 (서버 전용, 관리자 키로만 쓰기 가능)
 *
 * - login_logs: 회원 로그인 기록, 3개월 보관 (통신비밀보호법, pg_cron 예약 작업이 자동 삭제)
 * - admin_access_logs: 관리자의 회원 정보 접근 기록, 1년 보관 (개인정보의 안전성 확보조치 기준 제8조)
 *
 * 기록 저장에 실패해도 로그인·관리자 작업은 막지 않고 서버 로그만 남김
 */

export type AdminAccessAction = "view_users" | "change_role" | "delete_user";

type HeaderReader = { get(name: string): string | null };

// 접속 IP (Vercel은 x-forwarded-for 첫 번째 값이 실제 접속 IP)
export function getClientIp(headers: HeaderReader) {
  const forwardedFor = headers.get("x-forwarded-for");

  if (forwardedFor) {
    return forwardedFor.split(",")[0].trim();
  }

  return headers.get("x-real-ip");
}

export async function recordLoginLog(params: { userId: string; provider: string; ip: string | null }) {
  const { error } = await supabaseAdmin.from("login_logs").insert({
    user_id: params.userId,
    provider: params.provider,
    ip: params.ip,
  });

  if (error) {
    console.error("login log error:", error);
  }
}

export async function recordAdminAccess(params: {
  adminId: string;
  action: AdminAccessAction;
  target?: string | null;
  detail?: string | null;
  ip: string | null;
}) {
  const { error } = await supabaseAdmin.from("admin_access_logs").insert({
    admin_id: params.adminId,
    action: params.action,
    target: params.target ?? null,
    detail: params.detail ?? null,
    ip: params.ip,
  });

  if (error) {
    console.error("admin access log error:", error);
  }
}
