// 월간 개인정보 점검 보고서 발송 (Vercel Cron, 매월 1일 09시 무렵 KST)
// CRON_SECRET이 맞을 때만 실행 (Vercel이 Authorization: Bearer <CRON_SECRET> 헤더로 호출)
// 테스트용으로 ?month=2026-12 처럼 기간을 지정할 수 있음 (지정하지 않으면 지난달)

import { NextResponse, type NextRequest } from "next/server";
import { runPrivacyReport } from "@/lib/privacyReport";

export async function GET(request: NextRequest) {
  const cronSecret = process.env.CRON_SECRET;

  if (!cronSecret) {
    return NextResponse.json({ message: "CRON_SECRET 환경변수가 없습니다." }, { status: 500 });
  }

  if (request.headers.get("authorization") !== `Bearer ${cronSecret}`) {
    return NextResponse.json({ message: "인증되지 않은 요청입니다." }, { status: 401 });
  }

  try {
    const result = await runPrivacyReport(request.nextUrl.searchParams.get("month"));

    return NextResponse.json({ message: "보고서를 발송했습니다.", ...result });
  } catch (error) {
    console.error("privacy report error:", error);

    return NextResponse.json({ message: "보고서 발송 중 오류가 발생했습니다." }, { status: 500 });
  }
}
