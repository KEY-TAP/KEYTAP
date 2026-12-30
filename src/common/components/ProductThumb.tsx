// 제품 사진 + 체크(왼쪽 위)·찜(오른쪽 아래) 버튼
// 바텀시트 카드(BottomSheetCard)와 찜 목록 카드(ProductCard)가 같이 사용
"use client";

import Image from "next/image";

// mui
import { styled } from "@mui/material/styles";

type ProductThumbProps = {
  imageSrc?: string;
  title: string;
  // next/image sizes (카드가 놓이는 자리의 폭)
  sizes: string;

  showCheck?: boolean;
  showLike?: boolean;
  checked: boolean;
  liked: boolean;
  onToggleCheck: () => void;
  onToggleLike: () => void;
};

export default function ProductThumb({
  imageSrc = "/noimg.png",
  title,
  sizes,
  showCheck = false,
  showLike = false,
  checked,
  liked,
  onToggleCheck,
  onToggleLike,
}: ProductThumbProps) {
  return (
    <ThumbArea>
      {showCheck && (
        <CheckButton type="button" onClick={onToggleCheck} aria-label={`${title} 선택`} aria-pressed={checked}>
          <CheckBox active={checked ? 1 : 0}>{checked && <CheckIcon />}</CheckBox>
        </CheckButton>
      )}

      <ThumbInner active={checked ? 1 : 0}>
        <StyledImage src={imageSrc} alt={title} fill sizes={sizes} />
      </ThumbInner>

      {showLike && (
        <LikeButton type="button" onClick={onToggleLike} aria-label={`${title} 찜`} aria-pressed={liked}>
          <LikeCircle active={liked ? 1 : 0}>
            <HeartIcon filled={liked} />
          </LikeCircle>
        </LikeButton>
      )}
    </ThumbArea>
  );
}

function CheckIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3.5" aria-hidden="true">
      <path d="M5 12l5 5 9-10" />
    </svg>
  );
}

function HeartIcon({ filled }: { filled: boolean }) {
  return (
    <svg width="17" height="17" viewBox="0 0 24 24" fill={filled ? "currentColor" : "none"} stroke="currentColor" strokeWidth="2" aria-hidden="true">
      <path d="M12 21s-7-4.4-9.3-8.6C1 9 3 5 6.6 5c2.1 0 3.4 1.2 5.4 3.3C14 6.2 15.3 5 17.4 5 21 5 23 9 21.3 12.4 19 16.6 12 21 12 21z" />
    </svg>
  );
}

type ActiveProps = { active?: number };
const activeOption = { shouldForwardProp: (prop: PropertyKey) => prop !== "active" };

const ThumbArea = styled("div")(() => ({
  position: "relative",
}));

// 고른 제품은 사진 둘레에 primary 테두리 (box-shadow라 사진 크기가 안 바뀜)
const ThumbInner = styled("div", activeOption)<ActiveProps>(({ theme, active }) => ({
  position: "relative",
  width: "100%",
  aspectRatio: "1 / 1",
  overflow: "hidden",
  borderRadius: "12px",
  background: theme.palette.background.subtle,
  boxShadow: active ? `0 0 0 3px ${theme.palette.primary.main}` : "none",
}));

const StyledImage = styled(Image)(() => ({
  objectFit: "cover",
}));

// 체크·찜 버튼: 보이는 크기보다 누르는 영역(44px)을 넓게 둠
const ThumbButton = styled("button")(() => ({
  position: "absolute",
  zIndex: 2,
  width: "44px",
  height: "44px",
  padding: 0,
  border: "none",
  background: "transparent",
  display: "grid",
  placeItems: "center",
  cursor: "pointer",
}));

const CheckButton = styled(ThumbButton)(() => ({
  top: "2px",
  left: "2px",
  borderRadius: "12px",
}));

const CheckBox = styled("span", activeOption)<ActiveProps>(({ theme, active }) => ({
  width: "26px",
  height: "26px",
  borderRadius: "7px",
  display: "grid",
  placeItems: "center",
  background: active ? theme.palette.primary.main : theme.palette.common.white,
  color: theme.palette.common.white,
  boxShadow: active ? "none" : `inset 0 0 0 1px ${theme.palette.grey[600]}`,
}));

const LikeButton = styled(ThumbButton)(() => ({
  right: "2px",
  bottom: "2px",
  borderRadius: "50%",
}));

const LikeCircle = styled("span", activeOption)<ActiveProps>(({ theme, active }) => ({
  width: "32px",
  height: "32px",
  borderRadius: "50%",
  display: "grid",
  placeItems: "center",
  background: theme.palette.common.white,
  color: active ? "#FF4B4B" : theme.palette.text.primary,
}));
