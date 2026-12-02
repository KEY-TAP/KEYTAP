// 관리자 회원 삭제 서버 API 라우트
// 삭제 권한 확인 후 이메일 분리 보관 + 계정 삭제 (회원 탈퇴와 같은 기준, deleteAccountWithRetention)
// admin → user만 삭제 가능
// super_admin → admin, user 모두 삭제 가능

import { NextResponse, type NextRequest } from "next/server";
import { createClient } from "@/lib/supabaseServer";
import { supabaseAdmin } from "@/lib/supabaseAdmin";
import { deleteAccountWithRetention } from "@/lib/deleteAccount";
import { getClientIp, recordAdminAccess } from "@/lib/accessLog";

const canDelete = (myRole: string | undefined, targetRole: string) => {
  if (myRole === "super_admin") return true;
  if (myRole === "admin" && targetRole === "user") return true;

  return false;
};

export async function DELETE(request: NextRequest, { params }: { params: Promise<{ userId: string }> }) {
  try {
    const { userId } = await params;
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
