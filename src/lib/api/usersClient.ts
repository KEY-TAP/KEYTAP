import { supabase } from "@/lib/supabaseClient";

// 현재 로그인한 유저의 role 가져오기
export async function getCurrentUserRole() {
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) return null;

  const { data, error } = await supabase.from("users").select("user_role").eq("user_id", user.id).single();

  if (error) return null;
  return data.user_role as "user" | "admin" | "super_admin";
}

// 유저 role 변경
export async function updateUserRoleClient(userId: string, role: string) {
  const { error } = await supabase.from("users").update({ user_role: role }).eq("user_id", userId);

  if (error) throw new Error(error.message);
}

// 유저 삭제 (서버 API에서 권한 확인 후 로그인 계정까지 삭제, 이메일 30일 분리 보관)
// admin → user만 삭제 가능
// super_admin → admin, user 모두 삭제 가능
export async function deleteUserClient(userId: string) {
  const response = await fetch(`/api/admin/users/${encodeURIComponent(userId)}`, { method: "DELETE" });

  if (!response.ok) {
    const body = (await response.json().catch(() => null)) as { message?: string } | null;

    throw new Error(body?.message ?? "회원 삭제 중 오류가 발생했습니다.");
  }
}
