// 관리자 등록·수정 화면(상품·스위치)이 같이 쓰는 폼 스타일
"use client";

import { alpha, styled } from "@mui/material/styles";
import Box from "@mui/material/Box";

import { InputField } from "@/common/components/form/formStyles";
import { OutlineButton } from "./tableStyles";

export const FormWrap = styled(Box)({ maxWidth: "960px" });

// 흰 카드 묶음
export const Section = styled("section")(({ theme }) => ({
  padding: "28px",
  borderRadius: "12px",
  backgroundColor: theme.palette.background.paper,
  boxShadow: `0 4px 20px ${alpha(theme.palette.primary.main, 0.08)}`,

  "& + &": { marginTop: "20px" },

  [theme.breakpoints.down("sm")]: { padding: "20px 16px" },
}));

export const SectionTitle = styled("h2")(({ theme }) => ({
  margin: 0,
  color: theme.palette.text.primary,
  fontSize: "18px",
  fontWeight: 700,
  lineHeight: 1.4,
}));

export const Guide = styled("p")(({ theme }) => ({
  margin: "8px 0 0",
  color: theme.palette.text.secondary,
  fontSize: "15px",
  lineHeight: 1.7,
}));

// 이름표(왼쪽 132px) + 입력칸(오른쪽)
export const FieldGrid = styled(Box)(({ theme }) => ({
  display: "grid",
  gridTemplateColumns: "132px minmax(0, 1fr)",
  alignItems: "start",
  gap: "16px 20px",
  marginTop: "20px",

  [theme.breakpoints.down("sm")]: {
    gridTemplateColumns: "minmax(0, 1fr)",
    gap: "8px",
  },
}));

export const FieldLabel = styled("label")(({ theme }) => ({
  paddingTop: "13px",
  color: theme.palette.text.primary,
  fontSize: "15px",
  fontWeight: 600,
  lineHeight: 1.5,

  [theme.breakpoints.down("sm")]: { paddingTop: "8px" },
}));

// 입력칸 (사용자 화면 입력칸과 같은 모양, 높이만 48px)
export const AdminInput = styled(InputField)({
  width: "100%",

  "& .MuiOutlinedInput-input, & .MuiSelect-select.MuiOutlinedInput-input": { height: "48px" },
  "& .MuiFormHelperText-root": { marginTop: "6px", lineHeight: 1.6 },
});

// 여러 줄 입력칸 (아래로 늘릴 수 있음)
export const AdminTextarea = styled(AdminInput)({
  "& textarea.MuiOutlinedInput-input": {
    height: "104px",
    minHeight: "104px",
    padding: "12px 16px",
    lineHeight: 1.6,
    resize: "vertical",
  },
});

// 목록 위 작은 버튼 (사진 추가, 선택 삭제 등)
export const SmallButton = styled(OutlineButton)({ height: "44px" });

export const UploadActions = styled(Box)({
  display: "flex",
  gap: "8px",
  marginTop: "16px",
});

// 화면 아래에 붙어 있는 취소·등록 버튼 줄
// 아래 여백 -56px: main 아래 여백(AdminShell)만큼 내려서 끝까지 스크롤해도 빈틈이 없게 함
export const StickyActions = styled(Box)(({ theme }) => ({
  position: "sticky",
  bottom: 0,
  zIndex: 2,
  display: "flex",
  flexWrap: "wrap",
  justifyContent: "flex-end",
  gap: "10px",
  margin: "24px -20px -56px",
  padding: "16px 20px",
  borderTop: `1px solid ${theme.palette.divider}`,
  backgroundColor: theme.palette.background.default,
}));
