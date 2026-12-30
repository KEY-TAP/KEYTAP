// 카드 컴포넌트
"use client";

import { useState } from "react";

// mui
import { styled } from "@mui/material/styles";
import Typography from "@mui/material/Typography";

import ProductThumb from "./ProductThumb";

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
  imageSrc,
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
      <ProductThumb
        imageSrc={imageSrc}
        title={title}
        sizes="(max-width: 679px) 44vw, (max-width: 979px) 33vw, 20vw"
        showCheck={showCheck}
        showLike={showLike}
        checked={checked}
        liked={liked}
        onToggleCheck={handleToggleCheck}
        onToggleLike={handleToggleLike}
      />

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

type ActiveProps = { active?: number };
const activeOption = { shouldForwardProp: (prop: PropertyKey) => prop !== "active" };

const CardWrap = styled("div")(() => ({
  width: "100%",
}));

// 제품명 → 태그 순서로 한 줄에 두고, 좁으면 태그가 아래로 내려감
const InfoArea = styled("div")(() => ({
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
