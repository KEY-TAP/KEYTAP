import "server-only";
import { supabaseAdmin } from "@/lib/supabaseAdmin";

/**
 * 회원 계정 삭제 (회원 탈퇴·관리자 삭제 공통)
 *
 * 1. 이메일을 withdrawn_emails에 분리 보관 (부정 이용 방지, 30일 후 pg_cron 예약 작업이 자동 삭제)
 * 2. 로그인 계정(auth.users) 삭제
 *    - users·user_profiles·user_agreements: CASCADE로 함께 삭제
 *    - user_plays·user_product_likes: SET NULL로 사용자 연결만 끊고 기록은 남김 (익명화)
 *    - purchase_clicks: SET NULL
 *
 * 계정 삭제에 실패하면 보관한 이메일도 되돌림
 */
export async function deleteAccountWithRetention(userId: string, email: string | null | undefined) {
  let retainedId: number | null = null;

  if (email) {
    const { data, error } = await supabaseAdmin
      .from("withdrawn_emails")
      .insert({ email })
      .select("id")
      .single();

    if (error) {
      return { message: error.message };
    }

    retainedId = data.id;
  }

  const { error: deleteError } = await supabaseAdmin.auth.admin.deleteUser(userId);

  if (deleteError) {
    if (retainedId !== null) {
      await supabaseAdmin.from("withdrawn_emails").delete().eq("id", retainedId);
    }

    return { message: deleteError.message };
  }

  return null;
}
