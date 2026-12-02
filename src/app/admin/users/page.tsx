import { headers } from "next/headers";
import { getUsers } from "@/lib/api/users";
import { createClient } from "@/lib/supabaseServer";
import { getClientIp, recordAdminAccess } from "@/lib/accessLog";
import UserTable from "./_components/userTable";
import Box from "@mui/material/Box";
import Header from "../_components/Header";

export default async function UsersPage() {
  const users = await getUsers();

  // 관리자 회원 목록 조회 기록 (1년 보관)
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (user) {
    await recordAdminAccess({
      adminId: user.id,
      action: "view_users",
      detail: `${users.length}명`,
      ip: getClientIp(await headers()),
    });
  }

  return (
    <Box>
      {/* 헤더 */}
      <Header title="유저 관리" />

      <UserTable users={users} />
    </Box>
  );
}
