"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import Image from "next/image";

// mui
import Tooltip from "@mui/material/Tooltip";
import { styled } from "@mui/material/styles";

export interface HeroImage {
  src: string;
  alt: string;
}

interface Props {
  // page.tsx에서 접속할 때마다 순서를 섞어서 내려줌
  images: HeroImage[];
}

// 다음 사진으로 넘어가는 간격
const SLIDE_INTERVAL = 4000;

// 이만큼(px) 이상 옆으로 밀면 다음/이전 사진으로 넘김
const SWIPE_THRESHOLD = 40;

// 움직임 줄이기 설정 구독 (설정이 바뀌면 바로 반영)
const REDUCED_MOTION_QUERY = "(prefers-reduced-motion: reduce)";

const subscribeReducedMotion = (onChange: () => void) => {
  const mediaQuery = window.matchMedia(REDUCED_MOTION_QUERY);
  mediaQuery.addEventListener("change", onChange);
  return () => mediaQuery.removeEventListener("change", onChange);
};

const getReducedMotion = () => window.matchMedia(REDUCED_MOTION_QUERY).matches;

// 서버 렌더링 시에는 설정을 알 수 없으므로 기본값(자동 넘김)으로 처리
const getReducedMotionOnServer = () => false;

export default function HeroSlider({ images }: Props) {
  const [currentIndex, setCurrentIndex] = useState(0);

  // 사용자가 직접 멈춤/재생을 누른 값 (누르기 전에는 null)
  const [userPaused, setUserPaused] = useState<boolean | null>(null);

  // 움직임 줄이기 설정을 켠 사용자는 직접 재생하기 전까지 자동 넘김을 멈춤
  const prefersReducedMotion = useSyncExternalStore(
    subscribeReducedMotion,
    getReducedMotion,
    getReducedMotionOnServer,
  );
  const isPlaying =
    userPaused === null ? !prefersReducedMotion : !userPaused;

  // 자동 넘김 (멈춤 상태이거나 사진이 1장 이하면 동작 안 함)
  // 직접 넘긴 경우(currentIndex 변경)에도 간격을 처음부터 다시 셈
  useEffect(() => {
    if (!isPlaying || images.length < 2) return;

    const timer = setTimeout(() => {
      setCurrentIndex((prev) => (prev + 1) % images.length);
    }, SLIDE_INTERVAL);

    return () => clearTimeout(timer);
  }, [isPlaying, images.length, currentIndex]);

  // 터치로 옆으로 밀어서 넘기기 (마우스 드래그는 제외)
  const swipeStartX = useRef<number | null>(null);

  const goPrev = () => setCurrentIndex((prev) => (prev - 1 + images.length) % images.length);
  const goNext = () => setCurrentIndex((prev) => (prev + 1) % images.length);

  const handlePointerDown = (event: React.PointerEvent) => {
    if (event.pointerType === "mouse") return;
    swipeStartX.current = event.clientX;
  };

  const handlePointerUp = (event: React.PointerEvent) => {
    if (swipeStartX.current === null) return;

    const distance = event.clientX - swipeStartX.current;
    swipeStartX.current = null;

    if (images.length < 2 || Math.abs(distance) < SWIPE_THRESHOLD) return;
    if (distance < 0) goNext();
    else goPrev();
  };

  if (images.length === 0) return null;

  const toggleLabel = isPlaying ? "슬라이드 자동 넘김 멈추기" : "슬라이드 자동 넘김 재생";

  return (
    <SliderWrap role="region" aria-roledescription="carousel" aria-label="키보드 사진">
      <SlideViewport
        aria-live={isPlaying ? "off" : "polite"}
        onPointerDown={handlePointerDown}
        onPointerUp={handlePointerUp}
        onPointerCancel={() => (swipeStartX.current = null)}
      >
        {images.map((image, index) => {
          const isActive = index === currentIndex;

          return (
            <Slide
              key={image.src}
              role="group"
              aria-roledescription="slide"
              aria-label={`${index + 1} / ${images.length}`}
              aria-hidden={!isActive}
              data-active={isActive}
            >
              <Image
                src={image.src}
                alt={image.alt}
                fill
                sizes="(max-width: 979px) 100vw, 50vw"
                priority={index === 0}
                style={{ objectFit: "cover" }}
              />
            </Slide>
          );
        })}
      </SlideViewport>

      {images.length > 1 && (
        <ControlRow>
          {/* 이전·다음 버튼 + 현재 사진 번호 (< 1 / 4 >) */}
          <ControlButton type="button" aria-label="이전 사진 보기" onClick={goPrev}>
            <ArrowIcon d="M15 6l-6 6 6 6" />
          </ControlButton>
          <CounterText aria-hidden="true">
            {currentIndex + 1} / {images.length}
          </CounterText>
          <ControlButton type="button" aria-label="다음 사진 보기" onClick={goNext}>
            <ArrowIcon d="M9 6l6 6-6 6" />
          </ControlButton>

          <Tooltip title={toggleLabel}>
            <ControlButton
              type="button"
              aria-label={toggleLabel}
              onClick={() => setUserPaused(isPlaying)}
            >
              <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                <path d={isPlaying ? "M7 5h4v14H7zM13 5h4v14h-4z" : "M8 5l12 7-12 7z"} />
              </svg>
            </ControlButton>
          </Tooltip>
        </ControlRow>
      )}
    </SliderWrap>
  );
}

function ArrowIcon({ d }: { d: string }) {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
      <path d={d} />
    </svg>
  );
}

// 스타일드 컴포넌트
// 부모(히어로 오른쪽 칸) 크기를 그대로 채움
const SliderWrap = styled("section")(() => ({
  position: "absolute",
  inset: 0,
  overflow: "hidden",
}));

const SlideViewport = styled("div")(() => ({
  position: "absolute",
  inset: 0,
  // 세로 스크롤은 그대로, 가로로 미는 동작만 넘김에 사용
  touchAction: "pan-y",
}));

const Slide = styled("div")(() => ({
  position: "absolute",
  inset: 0,
  opacity: 0,
  transition: "opacity 300ms ease-out",

  "&[data-active='true']": {
    opacity: 1,
  },

  "@media (prefers-reduced-motion: reduce)": {
    transition: "none",
  },
}));

// 사진 왼쪽 아래에 떠 있는 조작 버튼 묶음
const ControlRow = styled("div")(({ theme }) => ({
  position: "absolute",
  left: "24px",
  bottom: "24px",
  display: "flex",
  alignItems: "center",
  height: "44px",
  borderRadius: "22px",
  overflow: "hidden",
  background: theme.palette.common.white,
}));

const CounterText = styled("span")(({ theme }) => ({
  width: "40px",
  textAlign: "center",
  fontSize: "15px",
  fontVariantNumeric: "tabular-nums",
  color: theme.palette.text.primary,
}));

const ControlButton = styled("button")(({ theme }) => ({
  width: "44px",
  height: "44px",
  padding: 0,
  border: 0,
  background: "transparent",
  color: theme.palette.text.primary,
  cursor: "pointer",
  display: "grid",
  placeItems: "center",
  transition: "background-color .3s ease",

  "@media (hover: hover)": {
    "&:hover": {
      background: theme.palette.secondary.main,
    },
  },

  // 묶음 밖으로 나간 포커스 표시가 잘리지 않게 안쪽에 그림
  "&:focus-visible": {
    outlineOffset: "-3px",
  },
}));
