// 관리자 회원 관리 서버 API 라우트
// DELETE: 삭제 권한 확인 후 이메일 분리 보관 + 계정 삭제 (회원 탈퇴와 같은 기준, deleteAccountWithRetention)
//   admin → user만 삭제 가능
//   super_admin → admin, user 모두 삭제 가능
// PATCH: 회원 유형 변경 (users 수정은 이 API에서만, 관리자 키 사용)
//   본인 계정은 변경 불가 (스스로 권한을 내려 되돌릴 수 없게 되는 것 방지)
//   admin → 정회원(user)↔관리자(admin)만 변경 가능, 슈퍼관리자 지정·슈퍼관리자 계정 변경 불가
//   super_admin → 모든 회원 유형 변경 가능

import { NextResponse, type NextRequest } from "next/server";
import { createClient } from "@/lib/supabaseServer";
import { supabaseAdmin } from "@/lib/supabaseAdmin";
import { deleteAccountWithRetention } from "@/lib/deleteAccount";
import { getClientIp, recordAdminAccess } from "@/lib/accessLog";

// 회원 아이디(uuid) 형식 확인 (형식이 틀리면 DB 오류 대신 404)
const UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

const canDelete = (myRole: string | undefined, targetRole: string) => {
  if (myRole === "super_admin") return true;
  if (myRole === "admin" && targetRole === "user") return true;

  return false;
};

const USER_ROLES = ["user", "admin", "super_admin"] as const;
type UserRole = (typeof USER_ROLES)[number];

const isUserRole = (value: unknown): value is UserRole => USER_ROLES.includes(value as UserRole);

// 일반 관리자가 다룰 수 있는 회원 유형
const ADMIN_MANAGEABLE_ROLES: string[] = ["user", "admin"];

const canChangeRole = (myRole: string | undefined, targetRole: string, newRole: UserRole) => {
  if (myRole === "super_admin") return true;
  if (myRole === "admin") return ADMIN_MANAGEABLE_ROLES.includes(targetRole) && ADMIN_MANAGEABLE_ROLES.includes(newRole);

  return false;
};

export async function PATCH(request: NextRequest, { params }: { params: Promise<{ userId: string }> }) {
  try {
    const { userId } = await params;

    if (!UUID_PATTERN.test(userId)) {
      return NextResponse.json({ message: "회원을 찾을 수 없습니다." }, { status: 404 });
    }
    const body = (await request.json().catch(() => ({}))) as { role?: unknown };

    if (!isUserRole(body.role)) {
      return NextResponse.json({ message: "회원 유형이 올바르지 않습니다." }, { status: 400 });
    }

    const newRole = body.role;
    const supabase = await createClient();

    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ message: "로그인이 필요합니다." }, { status: 401 });
    }

    const { data: roleRows, error: roleError } = await supabaseAdmin
      .from("users")
      .select("user_id, user_role")
      .in("user_id", [user.id, userId]);

    if (roleError) {
      console.error("admin role change role error:", roleError);

      return NextResponse.json({ message: "회원 정보를 확인할 수 없습니다." }, { status: 500 });
    }

    const myRole = roleRows?.find((row) => row.user_id === user.id)?.user_role;
    const target = roleRows?.find((row) => row.user_id === userId);

    if (myRole !== "admin" && myRole !== "super_admin") {
      return NextResponse.json({ message: "관리자만 회원 유형을 변경할 수 있습니다." }, { status: 403 });
    }

    if (userId === user.id) {
      return NextResponse.json({ message: "본인의 회원 유형은 변경할 수 없습니다." }, { status: 403 });
    }

    if (!target) {
      return NextResponse.json({ message: "변경할 회원을 찾을 수 없습니다." }, { status: 404 });
    }

    if (!canChangeRole(myRole, target.user_role, newRole)) {
      return NextResponse.json({ message: "이 회원 유형으로 변경할 권한이 없습니다." }, { status: 403 });
    }

    if (target.user_role === newRole) {
      return NextResponse.json({ message: "회원 유형이 이미 같습니다." });
    }

    const { error: updateError } = await supabaseAdmin
      .from("users")
      .update({ user_role: newRole })
      .eq("user_id", userId);

    if (updateError) {
      console.error("admin role change error:", updateError);

      return NextResponse.json({ message: "회원 유형 변경 중 오류가 발생했습니다." }, { status: 500 });
    }

    // 관리자 회원 유형 변경 기록 (1년 보관)
    await recordAdminAccess({
      adminId: user.id,
      action: "change_role",
      target: userId,
      detail: `${target.user_role} → ${newRole}`,
      ip: getClientIp(request.headers),
    });

    return NextResponse.json({ message: "회원 유형이 변경되었습니다." });
  } catch (error) {
    console.error("admin role change route error:", error);

    return NextResponse.json({ message: "회원 유형 변경 중 오류가 발생했습니다." }, { status: 500 });
  }
}

export async function DELETE(request: NextRequest, { params }: { params: Promise<{ userId: string }> }) {
  try {
    const { userId } = await params;

    if (!UUID_PATTERN.test(userId)) {
      return NextResponse.json({ message: "회원을 찾을 수 없습니다." }, { status: 404 });
    }
    const supabase = await createClient();

    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ message: "로그인이 필요합니다." }, { status: 401 });
    }

    const { data: roleRows, error: roleError } = await supabaseAdmin
      .from("users")
      .select("user_id, user_role")
      .in("user_id", [user.id, userId]);

    if (roleError) {
      console.error("admin delete role error:", roleError);

      return NextResponse.json({ message: "회원 정보를 확인할 수 없습니다." }, { status: 500 });
    }

    const myRole = roleRows?.find((row) => row.user_id === user.id)?.user_role;
    const target = roleRows?.find((row) => row.user_id === userId);

    if (myRole !== "admin" && myRole !== "super_admin") {
      return NextResponse.json({ message: "관리자만 회원을 삭제할 수 있습니다." }, { status: 403 });
    }

    if (!target) {
      return NextResponse.json({ message: "삭제할 회원을 찾을 수 없습니다." }, { status: 404 });
    }

    if (!canDelete(myRole, target.user_role)) {
      return NextResponse.json({ message: "이 회원을 삭제할 권한이 없습니다." }, { status: 403 });
    }

    const { data: targetAuth, error: targetAuthError } = await supabaseAdmin.auth.admin.getUserById(userId);

    if (targetAuthError) {
      console.error("admin delete auth user error:", targetAuthError);

      return NextResponse.json({ message: "회원 정보를 확인할 수 없습니다." }, { status: 500 });
    }

    const deleteError = await deleteAccountWithRetention(userId, targetAuth.user?.email);

    if (deleteError) {
      console.error("admin delete error:", deleteError);

      return NextResponse.json({ message: "회원 삭제 중 오류가 발생했습니다." }, { status: 500 });
    }

    // 관리자 회원 삭제 기록 (1년 보관)
    await recordAdminAccess({
      adminId: user.id,
      action: "delete_user",
      target: userId,
      detail: target.user_role,
      ip: getClientIp(request.headers),
    });

    return NextResponse.json({ message: "회원이 삭제되었습니다." });
  } catch (error) {
    console.error("admin delete route error:", error);

    return NextResponse.json({ message: "회원 삭제 중 오류가 발생했습니다." }, { status: 500 });
  }
}
