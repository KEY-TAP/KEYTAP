// 유저가 소셜 로그인 후 리디렉션되는 콜백 페이지
// 처음 로그인한 소셜 계정(회원 정보 users 행이 없음)은 약관 동의 페이지로 보냄

import { NextResponse, type NextRequest } from "next/server";
import { createServerClient } from "@supabase/ssr";
import { getClientIp, recordLoginLog } from "@/lib/accessLog";

export async function GET(request: NextRequest) {
  const requestUrl = new URL(request.url);
  const code = requestUrl.searchParams.get("code");

  const response = NextResponse.redirect(new URL("/MainPage", request.url));

  if (code) {
    const supabase = createServerClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
      {
        cookies: {
          getAll() {
            return request.cookies.getAll();
          },
          setAll(cookiesToSet) {
            cookiesToSet.forEach(({ name, value, options }) => {
              response.cookies.set(name, value, options);
            });
          },
        },
      },
    );

    await supabase.auth.exchangeCodeForSession(code);

    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (user) {
      // 로그인 기록 저장 (3개월 보관)
      await recordLoginLog({
        userId: user.id,
        provider: user.app_metadata?.provider ?? "google",
        ip: getClientIp(request.headers),
      });

      const { data: userRow } = await supabase.from("users").select("user_id").eq("user_id", user.id).maybeSingle();

      // 로그인 쿠키는 그대로 두고 이동할 곳만 바꿈
      if (!userRow) {
        response.headers.set("location", new URL("/ConsentPage", request.url).toString());
      }
    }
  }

  return response;
}
