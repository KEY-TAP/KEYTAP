import { createClient } from "@/lib/supabaseServer";

import DashboardLayout from "./_components/DashboardLayout";

interface LikeRow {
  fk_product_id: number;
  products: {
    product_name: string;
    brands: {
      brand_name: string;
    } | null;
  } | null;
}

// 대시보드 통계(유저 수·재생 수·인기 모델)에서 빼는 관리자 권한 (PostgREST in 필터 형식)
// 관리자가 로그인한 채 남긴 테스트 기록은 집계하지 않음 (비로그인 재생은 구분할 수 없어 포함됨)
const ADMIN_ROLES_FILTER = "(admin,super_admin)";

const KST_OFFSET_MS = 9 * 60 * 60 * 1000;
const ONE_DAY_MS = 24 * 60 * 60 * 1000;

// Supabase는 한 번에 최대 1,000행만 돌려줘서 나눠서 끝까지 조회
const PAGE_SIZE = 1000;

type SupabaseServerClient = Awaited<ReturnType<typeof createClient>>;

/**
 * 관리자 계정 ID 목록 (통계에서 제외용)
 * 조회에 실패하면 빈 목록 (제외 없이 집계)
 */
async function fetchAdminUserIds(supabase: SupabaseServerClient) {
  const { data } = await supabase.from("users").select("user_id").in("user_role", ["admin", "super_admin"]);

  return (data ?? []).map((row) => row.user_id);
}

/**
 * 전체 찜 기록 조회 (인기 제품 집계용, 관리자 찜 제외)
 * 1,000행씩 나눠서 마지막까지 가져옴
 */
async function fetchAllLikes(supabase: SupabaseServerClient, adminIdsFilter: string | null) {
  const rows: LikeRow[] = [];

  for (let from = 0; ; from += PAGE_SIZE) {
    const baseQuery = supabase
      .from("user_product_likes")
      .select("fk_product_id, products(product_name, brands(brand_name))")
      .order("id", { ascending: true })
      .range(from, from + PAGE_SIZE - 1);

    // 탈퇴로 익명화된 찜(fk_user_id null)도 포함하고 관리자 찜만 제외
    const { data, error } = adminIdsFilter
      ? await baseQuery.or(`fk_user_id.is.null,fk_user_id.not.in.${adminIdsFilter}`)
      : await baseQuery;

    if (error) return { data: null, error };

    rows.push(...(data as unknown as LikeRow[]));

    if (data.length < PAGE_SIZE) break;
  }

  return { data: rows, error: null };
}

/**
 * 한국 시간 기준 오늘 00:00을 UTC Date 객체로 반환
 *
 * 예:
 * 한국 시간 2026-04-22 00:00
 * UTC 시간 2026-04-21 15:00
 */
function getKstTodayStart(now = new Date()) {
  const kstNow = new Date(now.getTime() + KST_OFFSET_MS);

  const todayStartTimestamp =
    Date.UTC(kstNow.getUTCFullYear(), kstNow.getUTCMonth(), kstNow.getUTCDate()) - KST_OFFSET_MS;

  return new Date(todayStartTimestamp);
}

/**
 * UTC Date 객체를 한국 시간 기준 M/D 형태로 변환
 *
 * 예:
 * 2026-04-21T15:00:00.000Z
 * → 4/22
 */
function getKstDateLabel(date: Date) {
  const kstDate = new Date(date.getTime() + KST_OFFSET_MS);

  const month = kstDate.getUTCMonth() + 1;
  const day = kstDate.getUTCDate();

  return `${month}/${day}`;
}

export default async function AdminHome() {
  const supabase = await createClient();

  /**
   * 한국 시간 기준 조회 범위
   *
   * todayStart: 오늘 00:00
   * tomorrowStart: 내일 00:00
   * sevenDaysStart: 오늘 포함 7일 전 시작 시각
   */
  const todayStart = getKstTodayStart();
  const tomorrowStart = new Date(todayStart.getTime() + ONE_DAY_MS);
  const sevenDaysStart = new Date(todayStart.getTime() - ONE_DAY_MS * 6);

  const todayStartISO = todayStart.toISOString();
  const tomorrowStartISO = tomorrowStart.toISOString();

  // 최근 7일 각 날짜의 시작 시각 (한국 시간 00:00)
  const dayStarts = Array.from({ length: 7 }, (_, index) => new Date(sevenDaysStart.getTime() + ONE_DAY_MS * index));

  // 관리자 계정 기록 제외 조건 ("id1","id2" 형식, 관리자가 없으면 null)
  const adminIds = await fetchAdminUserIds(supabase);
  const adminIdsFilter = adminIds.length > 0 ? `(${adminIds.map((id) => `"${id}"`).join(",")})` : null;

  // 기간 안의 재생 수 (비로그인 재생은 포함하고, 관리자 계정 재생은 제외)
  const countPlays = (fromISO: string, toISO: string) => {
    const query = supabase
      .from("user_plays")
      .select("*", {
        count: "exact",
        head: true,
      })
      .gte("played_at", fromISO)
      .lt("played_at", toISO);

    return adminIdsFilter ? query.or(`fk_user_id.is.null,fk_user_id.not.in.${adminIdsFilter}`) : query;
  };

  /**
   * 서로 의존하지 않는 Supabase 요청을 병렬로 실행
   */
  const [todaySignupsResult, totalUsersResult, todayPlaysResult, dailyPlayResults, popularResult] =
    await Promise.all([
      // 오늘 가입자 수 (관리자 계정 제외)
      supabase
        .from("users")
        .select("*", {
          count: "exact",
          head: true,
        })
        .not("user_role", "in", ADMIN_ROLES_FILTER)
        .gte("created_at", todayStartISO)
        .lt("created_at", tomorrowStartISO),

      // 총 유저 수 (관리자 계정 제외)
      supabase
        .from("users")
        .select("*", {
          count: "exact",
          head: true,
        })
        .not("user_role", "in", ADMIN_ROLES_FILTER),

      // 오늘 재생 수 (관리자 계정 제외)
      countPlays(todayStartISO, tomorrowStartISO),

      // 최근 7일 날짜별 재생 수 (기록을 받아오지 않고 개수만 세서 1,000행 제한 없음, 관리자 계정 제외)
      Promise.all(
        dayStarts.map((dayStart) =>
          countPlays(dayStart.toISOString(), new Date(dayStart.getTime() + ONE_DAY_MS).toISOString()),
        ),
      ),

      // 인기 제품 (전체 찜 기록, 관리자 계정 제외)
      fetchAllLikes(supabase, adminIdsFilter),
    ]);

  /**
   * Supabase 조회 오류 처리
   */
  const dashboardError =
    todaySignupsResult.error ??
    totalUsersResult.error ??
    todayPlaysResult.error ??
    dailyPlayResults.find((result) => result.error)?.error ??
    popularResult.error;

  if (dashboardError) {
    throw new Error(`대시보드 데이터를 불러오지 못했습니다: ${dashboardError.message}`);
  }

  const todaySignups = todaySignupsResult.count ?? 0;
  const totalUsers = totalUsersResult.count ?? 0;
  const todayPlays = todayPlaysResult.count ?? 0;

  /**
   * 방문 기록 테이블 정보가 없으므로 임시로 0 처리
   *
   * visitor_logs, daily_visitors 등의 방문 기록 테이블이 있다면
   * 실제 count 쿼리로 교체
   */
  const todayVisitors = 0;

  /**
   * 최근 7일 재생 수 (날짜별 개수 조회 결과를 차트 데이터로 변환)
   */
  const chartData = dayStarts.map((dayStart, index) => ({
    date: getKstDateLabel(dayStart),
    count: dailyPlayResults[index].count ?? 0,
  }));

  /**
   * 제품별 좋아요 수 집계
   */
  const likeCount: Record<
    string,
    {
      name: string;
      brand: string;
      count: number;
    }
  > = {};

  const popularRows = popularResult.data ?? [];

  popularRows.forEach((row) => {
    const productId = String(row.fk_product_id);

    if (!likeCount[productId]) {
      likeCount[productId] = {
        name: row.products?.product_name ?? "",
        brand: row.products?.brands?.brand_name ?? "",
        count: 0,
      };
    }

    likeCount[productId].count += 1;
  });

  const popularProducts = Object.values(likeCount)
    .sort((first, second) => second.count - first.count)
    .slice(0, 5);

  return (
    <DashboardLayout
      stats={{
        todayVisitors,
        totalUsers,
        todaySignups,
        todayPlays,
      }}
      chartData={chartData}
      popularProducts={popularProducts}
    />
  );
}
