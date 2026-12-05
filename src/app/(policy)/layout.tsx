// 개인정보 처리방침·이용약관 페이지 레이아웃 (로그인 없이 누구나 볼 수 있음)

import Header from "@/common/layout/Header";
import Footer from "@/common/layout/Footer";
import MainLayout from "@/common/layout/MainLayout";

export default function PolicyLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <Header />
      <MainLayout>{children}</MainLayout>
      <Footer />
    </>
  );
}
