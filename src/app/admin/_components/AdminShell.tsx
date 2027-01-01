// 관리자 화면 틀: 왼쪽 메뉴 + 본문 (980px 미만에서는 메뉴가 위로 올라감)
"use client";

import { styled } from "@mui/material/styles";

import AdminSidebar from "./AdminSidebar";

export default function AdminShell({ children }: { children: React.ReactNode }) {
  return (
    <Shell>
      <AdminSidebar />
      <Main>{children}</Main>
    </Shell>
  );
}

const Shell = styled("div")(({ theme }) => ({
  display: "flex",
  minHeight: "100vh",

  [theme.breakpoints.down("md")]: { flexDirection: "column" },
}));

const Main = styled("main")({
  flex: 1,
  // 표·입력칸이 화면보다 넓어지지 않게
  minWidth: 0,
  // 아래 56px은 등록 화면 버튼 줄(StickyActions)의 바깥 여백과 같은 값
  padding: "24px clamp(20px, 3vw, 44px) 56px",
});
