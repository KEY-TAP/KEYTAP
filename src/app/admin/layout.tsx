import { redirect } from "next/navigation";
import AdminShell from "@/app/admin/_components/AdminShell";
import { AdminAuthProvider } from "@/app/admin/_components/AdminAuthContext";
import { createClient } from "@/lib/supabaseServer";

// 미들웨어와 동일한 검사를 서버 컴포넌트 레벨에서도 한 번 더 수행 (defense-in-depth)
export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/LoginPage?redirect=/admin");
  }

  const { data: userRow } = await supabase
    .from("users")
    .select("user_role")
    .eq("user_id", user.id)
    .single();

  if (userRow?.user_role !== "admin" && userRow?.user_role !== "super_admin") {
    redirect("/LoginPage?redirect=/admin");
  }

  // 관리자 상단 헤더에 표시할 실제 이름 조회 (user_profiles.name -> auth 메타데이터 순으로 폴백)
  const { data: profileData } = await supabase
    .from("user_profiles")
    .select("name")
    .eq("user_id", user.id)
    .maybeSingle();

  const adminName =
    profileData?.name ?? user.user_metadata?.name ?? user.user_metadata?.full_name ?? "";

  return (
    <AdminAuthProvider adminName={adminName}>
      <AdminShell>{children}</AdminShell>
    </AdminAuthProvider>
  );
}
