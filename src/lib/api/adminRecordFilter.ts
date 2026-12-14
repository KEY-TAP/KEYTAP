import type { SupabaseClient } from "@supabase/supabase-js";

// 관리자 통계(대시보드·상품 표·상품 엑셀)에서 빼는 관리자 권한
// 관리자가 로그인한 채 남긴 테스트 기록은 집계하지 않음 (비로그인 기록은 구분할 수 없어 포함됨)
const ADMIN_ROLES = ["admin", "super_admin"];

/**
 * 관리자 계정 기록을 빼는 조건 (PostgREST or 필터 형식, fk_user_id 칼럼 기준)
 * - 비로그인 기록과 탈퇴로 익명화된 기록(fk_user_id null)은 포함하고, 관리자 계정 기록만 제외
 * - 관리자가 없거나 조회에 실패하면 null (제외 없이 집계)
 * - 서버(supabaseServer)·브라우저(supabaseClient) 클라이언트 모두 사용 가능
 */
export async function fetchExcludeAdminCondition(supabase: SupabaseClient): Promise<string | null> {
  const { data } = await supabase.from("users").select("user_id").in("user_role", ADMIN_ROLES);
  const adminIds = (data ?? []).map((row) => row.user_id as string);

  if (adminIds.length === 0) return null;

  return `fk_user_id.is.null,fk_user_id.not.in.(${adminIds.map((id) => `"${id}"`).join(",")})`;
}
