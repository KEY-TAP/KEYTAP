// 하단 바텀 시트
"use client";

import React from "react";

// mui
import { styled } from "@mui/material/styles";
import Box from "@mui/material/Box";

import MoreButton from "../components/MoreButton";

type BottomSheetProps = {
  open: boolean;
  onToggle: () => void;
  onClose: () => void;
  // 닫혀 있을 때 오른쪽 아래 More 버튼을 보여줄지 (제품 정보의 More가 보이면 false)
  showFloatingMore?: boolean;
  children?: React.ReactNode;
};

export default function BottomSheet({
  open,
  onToggle,
  onClose,
  showFloatingMore = false,
  children,
}: BottomSheetProps) {
  return (
    <>
      <Dimmed open={open ? 1 : 0} onClick={onClose} />

      {/* 닫혀 있을 때: 오른쪽 아래 More 버튼 (제품 정보의 More가 화면에 안 보일 때만) */}
      <MoreButton
        variant="floating"
        onClick={onToggle}
        expanded={open}
        hidden={open || !showFloatingMore}
      />

      <SheetWrap open={open ? 1 : 0}>
        {/* 시트 안 오른쪽 위 Close 버튼 */}
        <CloseButton
          type="button"
          onClick={onClose}
          aria-label="Close, 다른 키보드 목록 닫기"
        >
          Close
        </CloseButton>

        <SheetContent>{children}</SheetContent>
      </SheetWrap>
    </>
  );
}

const Dimmed = styled("button", {
  shouldForwardProp: (prop) => prop !== "open",
})<{ open?: number }>(({ open }) => ({
  position: "fixed",
  inset: 0,
  zIndex: 1200,
  border: "none",
  padding: 0,
  margin: 0,
  background: "rgba(0, 0, 0, 0.55)",
  opacity: open ? 1 : 0,
  visibility: open ? "visible" : "hidden",
  transition: "all .3s ease",
  cursor: "pointer",
}));

const SheetWrap = styled("section", {
  shouldForwardProp: (prop) => prop !== "open",
})<{ open?: number }>(({ theme, open }) => ({
  position: "fixed",
  left: 0,
  bottom: 0,
  width: "100%",
  zIndex: 1300,
  // 가로로 눕힌 휴대폰처럼 화면이 낮으면 시트 안에서 스크롤 (위쪽 Close 버튼이 화면 밖으로 나가지 않게)
  maxHeight: "100dvh",
  overflowY: "auto",
  background: theme.palette.common.white,
  borderRadius: "20px 20px 0 0",

  transform: open ? "translateY(0)" : "translateY(100%)",
  // 닫혀 있을 땐 Tab 키로 안쪽 버튼에 들어가지 않게 숨김
  visibility: open ? "visible" : "hidden",
  transition: "transform .3s ease, visibility .3s",

  "@media (prefers-reduced-motion: reduce)": {
    transition: "none",
  },
}));

// 글자 끝이 본문 오른쪽 끝선(10% / 5%)에 맞도록 안쪽 여백만큼 당김
const CloseButton = styled("button")(({ theme }) => ({
  position: "absolute",
  top: "20px",
  right: "calc(10% - 16px)",
  zIndex: 1,
  height: "44px",
  padding: "0 16px",
  border: "none",
  borderRadius: "8px",
  background: "transparent",
  color: theme.palette.primary.main,
  fontFamily: "inherit",
  fontSize: "16px",
  fontWeight: 600,
  cursor: "pointer",
  transition: "background-color .2s ease",

  "@media (hover: hover)": {
    "&:hover": { background: theme.palette.background.subtle },
  },

  [theme.breakpoints.down("md")]: {
    right: "calc(5% - 16px)",
  },
}));

const SheetContent = styled(Box)(() => ({
  width: "100%",
  padding: "20px 0 24px",
}));
