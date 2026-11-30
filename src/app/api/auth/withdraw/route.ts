// 회원탈퇴 서버 API 라우트
// 비밀번호(또는 확인 문구) 재확인 후 이메일 분리 보관 + 계정 삭제 (deleteAccountWithRetention)

import { NextResponse, type NextRequest } from "next/server";
import { createClient } from "@supabase/supabase-js";
import { WITHDRAW_CONFIRM_TEXT } from "@/schemas/auth/signUpSchema";
import { deleteAccountWithRetention } from "@/lib/deleteAccount";

type WithdrawRequestBody = {
  password?: unknown;
  confirmText?: unknown;
};

const getAccessToken = (request: NextRequest) => {
  const authorization = request.headers.get("authorization");

  if (!authorization?.startsWith("Bearer ")) {
    return null;
  }

  return authorization.replace("Bearer ", "");
};

export async function POST(request: NextRequest) {
  try {
    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
    const supabaseServiceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

    if (!supabaseUrl || !supabaseAnonKey || !supabaseServiceRoleKey) {
      return NextResponse.json(
        { message: "Supabase 환경변수가 설정되지 않았습니다." },
        { status: 500 },
      );
    }

    const accessToken = getAccessToken(request);

    if (!accessToken) {
      return NextResponse.json({ message: "로그인이 필요합니다." }, { status: 401 });
    }

    const body = (await request.json().catch(() => ({}))) as WithdrawRequestBody;
    const password = typeof body.password === "string" ? body.password : "";
    const confirmText = typeof body.confirmText === "string" ? body.confirmText : "";

    const supabaseAuth = createClient(supabaseUrl, supabaseAnonKey, {
      auth: {
        persistSession: false,
        autoRefreshToken: false,
      },
    });

    const {
      data: { user },
      error: userError,
    } = await supabaseAuth.auth.getUser(accessToken);

    if (userError || !user) {
      return NextResponse.json({ message: "로그인 정보를 확인할 수 없습니다." }, { status: 401 });
    }

    /**
     * 이메일 가입자(비밀번호 있음): 비밀번호 재확인
     * Google 등 비밀번호가 없는 계정: 확인 문구 입력으로 대체
     * identities 정보가 없으면 기존 동작(비밀번호 재확인)을 유지
     */
    const hasPassword = user.identities
      ? user.identities.some((identity) => identity.provider === "email")
      : true;

    if (hasPassword) {
      if (password.trim().length === 0) {
        return NextResponse.json({ message: "비밀번호를 입력해주세요." }, { status: 400 });
      }

      if (!user.email) {
        return NextResponse.json(
          { message: "이메일 계정만 비밀번호 재확인이 가능합니다." },
          { status: 400 },
        );
      }

      const { error: passwordError } = await supabaseAuth.auth.signInWithPassword({
        email: user.email,
        password,
      });

      if (passwordError) {
        return NextResponse.json({ message: "비밀번호가 올바르지 않습니다." }, { status: 401 });
      }
    } else if (confirmText.trim() !== WITHDRAW_CONFIRM_TEXT) {
      return NextResponse.json(
        { message: `확인 문구가 올바르지 않습니다. "${WITHDRAW_CONFIRM_TEXT}"를 입력해주세요.` },
        { status: 400 },
      );
    }

    const deleteError = await deleteAccountWithRetention(user.id, user.email);

    if (deleteError) {
      console.error("withdraw delete error:", deleteError);

      return NextResponse.json(
        { message: "회원탈퇴 처리 중 오류가 발생했습니다." },
        { status: 500 },
      );
    }

    return NextResponse.json({
      message: "회원탈퇴가 완료되었습니다.",
    });
  } catch (error) {
    console.error("withdraw route error:", error);

    return NextResponse.json({ message: "회원탈퇴 처리 중 오류가 발생했습니다." }, { status: 500 });
  }
}
