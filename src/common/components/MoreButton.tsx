// 바텀시트(다른 키보드 목록)를 여닫는 글자 버튼
// - MoreButton floating: 화면 오른쪽 아래에 떠 있는 More (제품 정보의 More가 안 보일 때만 표시)
// - MoreButton inline: 제품 정보 오른쪽(모바일은 아래)에 놓이는 More
// - 둘 중 하나만 보임 (hidden으로 전환)
"use client";

import { styled, alpha } from "@mui/material/styles";

type MoreButtonProps = {
  variant: "floating" | "inline";
  onClick: () => void;
  // 바텀시트가 열려 있는지 (화면 낭독기용)
  expanded?: boolean;
  // 숨김 여부 (자리는 그대로 차지함)
  hidden?: boolean;
};

export default function MoreButton({
  variant,
  onClick,
  expanded = false,
  hidden = false,
}: MoreButtonProps) {
  const Button = variant === "floating" ? FloatingButton : InlineButton;

  return (
    <Button
      type="button"
      onClick={onClick}
      // 보이는 글자(More)를 포함한 이름 + 의미 설명
      aria-label="More, 다른 키보드 보기"
      aria-expanded={expanded}
      hide={hidden ? 1 : 0}
    >
      More
    </Button>
  );
}

type StyleProps = { hide?: number };

// floating / inline이 같이 쓰는 기본 모양
const PillButton = styled("button", {
  shouldForwardProp: (prop) => prop !== "hide",
})<StyleProps>(({ theme }) => ({
  display: "inline-flex",
  alignItems: "center",
  justifyContent: "center",
  height: "48px",
  padding: "0 28px",
  borderRadius: "999px",
  border: `1px solid ${theme.palette.grey[300]}`,
  background: theme.palette.common.white,
  color: theme.palette.primary.main,
  fontFamily: "inherit",
  fontSize: "16px",
  fontWeight: 600,
  lineHeight: 1,
  cursor: "pointer",
  transition: "background-color .2s ease, border-color .2s ease, opacity .2s ease, transform .2s ease, visibility .2s",

  // 호버는 마우스 환경에서만 (포커스 표시는 theme의 공통 스타일 사용)
  "@media (hover: hover)": {
    "&:hover": {
      background: theme.palette.background.subtle,
      borderColor: theme.palette.primary.main,
    },
  },

  "@media (prefers-reduced-motion: reduce)": {
    transition: "none",
  },
}));

const FloatingButton = styled(PillButton)<StyleProps>(({ theme, hide }) => ({
  position: "fixed",
  // 콘텐츠 오른쪽 끝에 맞춤 (MainLayout 좌우 여백 10% / 5%와 같음)
  right: "10%",
  bottom: "24px",
  zIndex: 1250,
  boxShadow: `0 8px 20px ${alpha(theme.palette.common.black, 0.12)}`,
  opacity: hide ? 0 : 1,
  transform: hide ? "translateY(8px)" : "none",
  visibility: hide ? "hidden" : "visible",
  pointerEvents: hide ? "none" : "auto",

  [theme.breakpoints.down("md")]: {
    right: "5%",
  },

  [theme.breakpoints.down("sm")]: {
    bottom: "16px",
  },
}));

const InlineButton = styled(PillButton)<StyleProps>(({ hide }) => ({
  opacity: hide ? 0 : 1,
  visibility: hide ? "hidden" : "visible",
}));
