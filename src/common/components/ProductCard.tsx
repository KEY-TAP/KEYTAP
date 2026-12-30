// 찜 목록 카드
"use client";

import { useState } from "react";

// mui
import { styled } from "@mui/material/styles";

import ProductThumb from "./ProductThumb";

type ProductCardProps = {
  imageSrc?: string;
  title: string;

  showCheck?: boolean;
  showLike?: boolean;

  defaultChecked?: boolean;
  defaultLiked?: boolean;

  // false를 돌려주면 체크를 바꾸지 않음 (최대 개수 초과 등)
  onCheckChange?: (checked: boolean) => boolean | void;
  onLikeChange?: (liked: boolean) => void;
};

export default function ProductCard({
  imageSrc,
  title,

  showCheck = false,
  showLike = false,

  defaultChecked = false,
  defaultLiked = false,

  onCheckChange,
  onLikeChange,
}: ProductCardProps) {
  const [checked, setChecked] = useState(defaultChecked);
  const [liked, setLiked] = useState(defaultLiked);

  const handleToggleCheck = () => {
    const nextChecked = !checked;
    const canChange = onCheckChange?.(nextChecked);

    if (canChange === false) {
      return;
    }

    setChecked(nextChecked);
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
        sizes="(max-width: 979px) 45vw, 20vw"
        showCheck={showCheck}
        showLike={showLike}
        checked={checked}
        liked={liked}
        onToggleCheck={handleToggleCheck}
        onToggleLike={handleToggleLike}
      />

      <TitleText active={checked ? 1 : 0}>{title}</TitleText>
    </CardWrap>
  );
}

const CardWrap = styled("div")(() => ({
  minWidth: 0,
}));

const TitleText = styled("p", {
  shouldForwardProp: (prop) => prop !== "active",
})<{ active?: number }>(({ theme, active }) => ({
  margin: "14px 0 0",
  fontSize: "17px",
  fontWeight: 600,
  lineHeight: 1.4,
  color: active ? theme.palette.primary.main : theme.palette.text.primary,
}));
