// 카드 컴포넌트
"use client";

import { useState } from "react";
import Image from "next/image";

// mui
import { styled } from "@mui/material/styles";
import Typography from "@mui/material/Typography";

type ProductCardProps = {
  imageSrc?: string;
  title: string;
  price?: number | string;
  tags?: string[];
  switchName?: string;

  showCheck?: boolean;
  showLike?: boolean;

  defaultChecked?: boolean;
  defaultLiked?: boolean;

  checked?: boolean;

  onCheckChange?: (checked: boolean) => boolean | void;
  onLikeChange?: (liked: boolean) => void;
};

export default function BottomSheetCard({
  imageSrc = "/image/default-image.png",
  title,
  price,
  tags,

  showCheck = false,
  showLike = false,

  defaultChecked = false,
  defaultLiked = false,

  checked: controlledChecked,

  onCheckChange,
  onLikeChange,
}: ProductCardProps) {
  const [internalChecked, setInternalChecked] = useState(defaultChecked);
  const [liked, setLiked] = useState(defaultLiked);

  const checked = controlledChecked !== undefined ? controlledChecked : internalChecked;

  const formattedPrice = typeof price === "number" ? `${price.toLocaleString()}원` : price;

  const displayTags = tags?.slice(0, 2) ?? [];

  const handleToggleCheck = () => {
    const nextChecked = !checked;
    const canChange = onCheckChange?.(nextChecked);

    if (canChange === false) {
      return;
    }

    if (controlledChecked === undefined) {
      setInternalChecked(nextChecked);
    }
  };

  const handleToggleLike = () => {
    const nextLiked = !liked;
    setLiked(nextLiked);
    onLikeChange?.(nextLiked);
  };

  return (
    <CardWrap>
      <ThumbArea>
        {showCheck && (
          <CheckButton
            type="button"
            onClick={handleToggleCheck}
            aria-label={`${title} 선택`}
            aria-pressed={checked}
          >
            <CheckBox active={checked ? 1 : 0}>{checked && <CheckIcon />}</CheckBox>
          </CheckButton>
        )}

        <ThumbInner active={checked ? 1 : 0}>
          <StyledImage
            src={imageSrc}
            alt={title}
            fill
            sizes="(max-width: 680px) 50vw, (max-width: 980px) 33vw, 320px"
          />
        </ThumbInner>

        {showLike && (
          <LikeButton
            type="button"
            onClick={handleToggleLike}
            aria-label={`${title} 찜`}
            aria-pressed={liked}
          >
            <LikeCircle active={liked ? 1 : 0}>
              <HeartIcon filled={liked} />
            </LikeCircle>
          </LikeButton>
        )}
      </ThumbArea>

      <InfoArea>
        <TitleText active={checked ? 1 : 0}>{title}</TitleText>

        {displayTags.length > 0 ? (
          displayTags.map((tag) => <TagBadge key={tag}>{tag}</TagBadge>)
        ) : formattedPrice ? (
          <PriceText>{formattedPrice}</PriceText>
        ) : null}
      </InfoArea>
    </CardWrap>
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

const CardWrap = styled("div")(() => ({
  width: "100%",
}));

const ThumbArea = styled("dl")(() => ({
  position: "relative",
  margin: "0px",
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

// 제품명 → 태그 순서로 한 줄에 두고, 좁으면 태그가 아래로 내려감
const InfoArea = styled("dt")(() => ({
  margin: "0px",
  paddingTop: "12px",
  display: "flex",
  flexWrap: "wrap",
  alignItems: "center",
  gap: "4px 8px",
}));

const TitleText = styled(Typography, activeOption)<ActiveProps>(({ theme, active }) => ({
  fontSize: "16px",
  fontWeight: 600,
  lineHeight: 1.4,
  letterSpacing: "-0.02em",
  color: active ? theme.palette.primary.main : theme.palette.text.primary,
  display: "-webkit-box",
  WebkitLineClamp: 2,
  WebkitBoxOrient: "vertical",
  overflow: "hidden",
  textOverflow: "ellipsis",
  wordBreak: "keep-all",
}));

const TagBadge = styled("span")(({ theme }) => ({
  flexShrink: 0,
  padding: "1px 7px",
  borderRadius: "4px",
  background: theme.palette.secondary.main,
  color: theme.palette.primary.main,
  fontSize: "12px",
  fontWeight: 600,
  lineHeight: 1.6,
  whiteSpace: "nowrap",
}));

const PriceText = styled(Typography)(({ theme }) => ({
  fontSize: "12px",
  fontWeight: 500,
  lineHeight: 1.6,
  letterSpacing: "-0.02em",
  color: theme.palette.common.black,
}));
