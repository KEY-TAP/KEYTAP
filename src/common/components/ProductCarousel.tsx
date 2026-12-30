"use client";

import React, { useCallback, useEffect } from "react";
import useEmblaCarousel from "embla-carousel-react";

// mui
import { styled } from "@mui/material/styles";
import Box from "@mui/material/Box";
import Typography from "@mui/material/Typography";

// mui icons
import ArrowLeftIcon from "@mui/icons-material/ArrowLeft";
import ArrowRightIcon from "@mui/icons-material/ArrowRight";
import BottomSheetCard from "./BottomSheetCard";
import BrandFilter, { type BrandFilterProps } from "./BrandFilter";
import { Button } from "@mui/material";

// 모바일에서 카드가 이 수 이하면 화면을 채우기에 모자라 끝에서 처음으로 이어지지 않음
const MOBILE_NO_LOOP_COUNT = 3;

export type ProductCarouselItem = {
  id: number | string;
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

type ProductCarouselProps = {
  title?: string;
  // 있으면 제목 자리에 브랜드 선택 드롭다운을 보여줌
  brandFilter?: BrandFilterProps;
  items: ProductCarouselItem[];
  // 선택된 상품의 공식몰 구매 링크 (없으면 '구매하러 가기' 비활성)
  purchaseUrl?: string | null;
  // '구매하러 가기' 클릭 시 실행 (클릭 기록용)
  onPurchaseClick?: () => void;
};

// 바텀시트에 들어가는 캐러셀
export default function ProductCarousel({
  title = "추천 상품",
  brandFilter,
  items,
  purchaseUrl,
  onPurchaseClick,
}: ProductCarouselProps) {
  const [carouselRef, carouselApi] = useEmblaCarousel({
    loop: true,
    align: "start",
    slidesToScroll: 1,
    dragFree: false,
  });

  // 브랜드 필터로 목록이 바뀌면 캐러셀을 다시 계산하고 맨 앞으로 이동
  const itemKey = items.map((item) => item.id).join(",");
  useEffect(() => {
    if (!carouselApi) return;
    carouselApi.reInit();
    carouselApi.scrollTo(0, true);
  }, [carouselApi, itemKey]);

  const scrollPrev = useCallback(() => {
    if (!carouselApi) return;
    carouselApi.scrollPrev();
  }, [carouselApi]);

  const scrollNext = useCallback(() => {
    if (!carouselApi) return;
    carouselApi.scrollNext();
  }, [carouselApi]);

  return (
    <Wrap>
      <TopRow>
        {brandFilter ? (
          <BrandFilter {...brandFilter} />
        ) : (
          <SectionTitle>{title}</SectionTitle>
        )}
      </TopRow>

      {/* 좌우 화살표는 양옆 여백 자리에 놓여 카드와 겹치지 않음 (모바일은 화살표 없이 밀어서 넘김) */}
      <CarouselRow>
        <ArrowButton type="button" onClick={scrollPrev} aria-label="이전 상품 보기">
          <ArrowLeftIcon />
        </ArrowButton>

        <Viewport ref={carouselRef}>
          <Container mobileEndGap={items.length <= MOBILE_NO_LOOP_COUNT ? 1 : 0}>
            {items.map((item) => (
              <Slide key={item.id}>
                <BottomSheetCard
                  imageSrc={item.imageSrc}
                  title={item.title}
                  price={item.price}
                  tags={item.tags}
                  switchName={item.switchName}
                  showCheck={item.showCheck}
                  showLike={item.showLike}
                  defaultChecked={item.defaultChecked}
                  defaultLiked={item.defaultLiked}
                  checked={item.checked}
                  onCheckChange={item.onCheckChange}
                  onLikeChange={item.onLikeChange}
                />
              </Slide>
            ))}
          </Container>
        </Viewport>

        <ArrowButton type="button" onClick={scrollNext} aria-label="다음 상품 보기">
          <ArrowRightIcon />
        </ArrowButton>
      </CarouselRow>

      {/* 구매 링크가 있으면 공식몰을 새 탭으로 열고, 없으면 비활성 */}
      <BottomRow>
        {purchaseUrl ? (
          <GotoButton
            href={purchaseUrl}
            target="_blank"
            rel="noopener noreferrer"
            variant="contained"
            color="inherit"
            onClick={onPurchaseClick}
          >
            <span>구매하러 가기</span>
          </GotoButton>
        ) : (
          <GotoButton type="button" variant="contained" color="inherit" disabled>
            <span>구매하러 가기</span>
          </GotoButton>
        )}
      </BottomRow>
    </Wrap>
  );
}

const Wrap = styled(Box)(() => ({
  width: "100%",
}));

// 좌우 여백은 본문과 같게 10% (md 이하 5%)
const TopRow = styled(Box)(({ theme }) => ({
  display: "flex",
  alignItems: "center",
  minHeight: "44px",
  padding: "0 10%",

  [theme.breakpoints.down("md")]: {
    padding: "0 5%",
  },
}));

const SectionTitle = styled(Typography)(({ theme }) => ({
  fontSize: "22px",
  fontWeight: 700,
  lineHeight: 1.2,
  letterSpacing: "-0.02em",
  color: theme.palette.text.primary,
}));

const CarouselRow = styled(Box)(({ theme }) => ({
  display: "flex",
  alignItems: "flex-start",
  marginTop: "12px",

  // 모바일: 왼쪽은 브랜드 이름과 줄을 맞추고, 오른쪽은 화면 끝까지 채워 다음 카드가 살짝 보이게 함
  [theme.breakpoints.down("sm")]: {
    paddingLeft: "5%",
  },
}));

// 고른 카드의 테두리(3px)가 잘리지 않게 안쪽 여백 4px을 두고, 그만큼 바깥으로 넓힘
const Viewport = styled("div")(({ theme }) => ({
  flex: 1,
  minWidth: 0,
  margin: "0 -4px",
  padding: "4px",
  overflow: "hidden",

  [theme.breakpoints.down("sm")]: {
    marginRight: 0,
    paddingRight: 0,
  },
}));

// 폭을 한 화면에 보이는 카드 수(PC 5, 태블릿 3)의 배수로 맞춰 카드 폭이 소수가 되지 않게 함
// (embla가 폭을 정수로 재서, 소수면 1px 차이로 끝에서 처음으로 이어지는 동작이 꺼질 수 있음)
const Container = styled("div", {
  shouldForwardProp: (prop) => prop !== "mobileEndGap",
})<{ mobileEndGap?: number }>(({ theme, mobileEndGap }) => ({
  display: "flex",
  width: "round(100% + 24px, 5px)",
  marginLeft: "-24px",

  [theme.breakpoints.down("md")]: {
    width: "round(100% + 24px, 3px)",
  },

  [theme.breakpoints.down("sm")]: {
    width: "auto",
    marginLeft: "-16px",

    // 이어지지 않을 땐 마지막 카드가 화면 끝에 붙지 않게 본문과 같은 여백을 둠
    "& > :last-child": {
      marginRight: mobileEndGap ? "5vw" : 0,
    },
  },
}));

const Slide = styled("div")(({ theme }) => ({
  flex: "0 0 20%",
  minWidth: 0,
  paddingLeft: "24px",
  boxSizing: "border-box",

  [theme.breakpoints.down("md")]: {
    flex: "0 0 calc(100% / 3)",
  },

  [theme.breakpoints.down("sm")]: {
    // 카드 2장 + 다음 카드 일부
    flex: "0 0 44%",
    paddingLeft: "16px",
  },
}));

// 위 여백: 카드 사진(정사각형) 높이의 가운데에 오도록 화면 폭으로 계산
// = 사진 폭의 절반 - 버튼 높이의 절반(22px) + 캐러셀 안쪽 여백(4px)
const ArrowButton = styled("button")(({ theme }) => ({
  flexShrink: 0,
  width: "10%",
  height: "44px",
  marginTop: "calc((80vw - 96px) / 10 - 18px)",
  padding: 0,
  border: "none",
  background: "transparent",
  color: theme.palette.text.primary,
  cursor: "pointer",
  display: "grid",
  placeItems: "center",
  // 캐러셀이 양옆으로 4px 넓어진 만큼 겹치므로 버튼을 위에 둠
  position: "relative",
  zIndex: 1,

  "& svg": {
    fontSize: "32px",
  },

  [theme.breakpoints.down("md")]: {
    width: "44px",
    marginTop: "calc((100vw - 136px) / 6 - 18px)",
  },

  [theme.breakpoints.down("sm")]: {
    display: "none",
  },
}));

const BottomRow = styled(Box)(({ theme }) => ({
  display: "flex",
  justifyContent: "flex-end",
  padding: "12px 10% 0",

  [theme.breakpoints.down("md")]: {
    padding: "12px 5% 0",
  },
}));

const GotoButton = styled(Button)(({ theme }) => ({
  position: "relative",
  overflow: "hidden",
  height: "48px",
  padding: "0 24px",
  fontSize: "16px",
  letterSpacing: "-0.02em",
  border: `1px solid ${theme.palette.primary.main}`,
  background: theme.palette.primary.main,

  transition: "color .3s ease",
  boxShadow: "none",

  "&::before": {
    content: '""',
    position: "absolute",
    inset: 0,
    background: theme.palette.background.default,
    transform: "scaleX(0)",
    transformOrigin: "left",
    transition: "transform .4s ease",
    zIndex: 0,
  },

  "& span": {
    position: "relative",
    zIndex: 1,
    transition: "all .3s ease",
    color: theme.palette.background.default,
  },

  "&:hover": {
    boxShadow: "none !important",
  },

  "&:hover span": {
    color: theme.palette.primary.main,
  },

  "&:hover::before": {
    transform: "scaleX(1)",
  },

  // 구매 링크가 없는 상품: theme의 회색 사용
  "&.Mui-disabled": {
    borderColor: theme.palette.grey[100],
    background: theme.palette.grey[100],
  },

  "&.Mui-disabled span": {
    color: theme.palette.grey[600],
  },
})) as typeof Button; // 링크(href)로 쓸 때 Button 타입 유지
