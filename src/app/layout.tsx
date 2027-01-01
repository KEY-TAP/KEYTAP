import type { Metadata } from "next";
import localFont from "next/font/local";
import { JetBrains_Mono } from "next/font/google";

import Providers from "./provider";

import { AppRouterCacheProvider } from "@mui/material-nextjs/v15-appRouter";

// Pretendard (SIL Open Font License 1.1, 라이선스: ./fonts/pretendard/LICENSE.txt)
// 한글 KS X 1001 범위로 줄인 subset 파일. 쓰는 굵기 4개만 포함
const pretendard = localFont({
  src: [
    { path: "./fonts/pretendard/Pretendard-Regular.subset.woff2", weight: "400", style: "normal" },
    { path: "./fonts/pretendard/Pretendard-Medium.subset.woff2", weight: "500", style: "normal" },
    { path: "./fonts/pretendard/Pretendard-SemiBold.subset.woff2", weight: "600", style: "normal" },
    { path: "./fonts/pretendard/Pretendard-Bold.subset.woff2", weight: "700", style: "normal" },
  ],
  variable: "--font-pretendard",
  display: "swap",
});

const jetbrains = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-mono",
});

export const metadata: Metadata = {
  title: {
    default: "Keytap",
    template: "%s | Keytap",
  },
  description: "타건 콘텐츠를 중심으로 한 커뮤니티 기반 제품 발견 플랫폼",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ko">
      <body className={`${pretendard.variable} ${jetbrains.variable}`}>
        <AppRouterCacheProvider>
          <Providers>{children}</Providers>
        </AppRouterCacheProvider>
      </body>
    </html>
  );
}
