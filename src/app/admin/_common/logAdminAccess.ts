"use server";

// 관리자 화면(클라이언트)에서 처리한 작업의 접근 기록 저장 (회원 유형 변경)
// 요청한 사람이 관리자인지 서버에서 확인 후 저장

import { headers } from "next/headers";
import { createClient } from "@/lib/supabaseServer";
import { supabaseAdmin } from "@/lib/supabaseAdmin";
import { getClientIp, recordAdminAccess } from "@/lib/accessLog";

export async function logRoleChange(targetUserId: string, newRole: string) {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) return;

  const { data: me } = await supabaseAdmin.from("users").select("user_role").eq("user_id", user.id).maybeSingle();

  if (me?.user_role !== "admin" && me?.user_role !== "super_admin") return;

  await recordAdminAccess({
    adminId: user.id,
    action: "change_role",
    target: targetUserId,
    detail: newRole,
    ip: getClientIp(await headers()),
  });
}
