// 이메일 로그인·가입 직후 로그인 기록 저장 API 라우트
// 구글 로그인은 callback 라우트에서 바로 저장

import { NextResponse, type NextRequest } from "next/server";
import { createClient } from "@/lib/supabaseServer";
import { getClientIp, recordLoginLog } from "@/lib/accessLog";

export async function POST(request: NextRequest) {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ message: "로그인이 필요합니다." }, { status: 401 });
  }

  await recordLoginLog({
    userId: user.id,
    provider: user.app_metadata?.provider ?? "email",
    ip: getClientIp(request.headers),
  });

  return NextResponse.json({ ok: true });
}
