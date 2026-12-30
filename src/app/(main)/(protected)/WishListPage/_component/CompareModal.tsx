"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";

// mui
import { styled } from "@mui/material/styles";
import Box from "@mui/material/Box";
import Modal from "@mui/material/Modal";
import Select from "@mui/material/Select";
import MenuItem from "@mui/material/MenuItem";

// mui icons
import CloseIcon from "@mui/icons-material/Close";
import ExpandMoreIcon from "@mui/icons-material/ExpandMore";

import SourceCredit from "@/common/components/SourceCredit";

export type CompareProduct = {
  id: number;
  title: string;
  imageSrc?: string;
  description?: string | null;
  // 제품 사진·타건음 출처 (없으면 표시 안 함)
  sourceText?: string | null;
  soundLabel: string;
  soundUrl?: string;
};

type CompareModalProps = {
  open: boolean;
  onClose: () => void;
  items: CompareProduct[];
  options: CompareProduct[];
};

export default function CompareModal({
  open,
  onClose,
  items,
  options,
}: CompareModalProps) {
  const [selectedIds, setSelectedIds] = useState<number[]>(() =>
    items.map((item) => item.id),
  );
  const [playingIndex, setPlayingIndex] = useState<number | null>(null);
  const audioRefs = useRef<Record<number, HTMLAudioElement>>({});

  // 언마운트 시 재생 중인 사운드 정지 (닫힐 때는 handleClose에서 직접 정지)
  useEffect(() => {
    return () => {
      Object.values(audioRefs.current).forEach((audio) => audio.pause());
    };
  }, []);

  // 모달을 닫을 때 재생 중이던 사운드도 함께 정지
  const handleClose = () => {
    Object.values(audioRefs.current).forEach((audio) => audio.pause());
    audioRefs.current = {};
    setPlayingIndex(null);
    onClose();
  };

  const handleTogglePlay = (index: number, soundUrl?: string) => {
    if (!soundUrl) return;

    // 같은 항목을 다시 누르면 정지
    if (playingIndex === index) {
      audioRefs.current[index]?.pause();
      setPlayingIndex(null);
      return;
    }

    // 다른 항목이 재생 중이었다면 정지 후 전환
    if (playingIndex !== null) {
      audioRefs.current[playingIndex]?.pause();
    }

    const audio = new Audio(soundUrl);
    audio.onended = () => setPlayingIndex(null);
    audioRefs.current[index] = audio;
    audio.play().catch(() => {});
    setPlayingIndex(index);
  };

  const handleChange = (index: number, value: string) => {
    // 선택이 바뀌면 재생 중이던 사운드는 정지
    audioRefs.current[index]?.pause();
    if (playingIndex === index) setPlayingIndex(null);

    const nextIds = [...selectedIds];
    nextIds[index] = Number(value);
    setSelectedIds(nextIds);
  };

  const selectedItems = selectedIds
    .map((id) => options.find((option) => option.id === id))
    .filter(Boolean) as CompareProduct[];

  // 비교 중인 제품 중 하나라도 출처가 있으면, 출처가 없는 칸도 같은 높이를 비워 둬서 칸끼리 줄을 맞춤
  const hasAnySource = selectedItems.some((item) => item.sourceText?.trim());

  return (
    <Modal
      open={open}
      onClose={handleClose}
      BackdropProps={{
        sx: {
          backgroundColor: "rgba(0,0,0,0.55)",
        },
      }}
    >
      <Overlay onClick={handleClose}>
        <ModalWrap
          role="dialog"
          aria-modal="true"
          aria-label="한눈에 비교하기"
          columnCount={selectedItems.length}
          onClick={(e) => e.stopPropagation()}
        >
          <CloseRow>
            <CloseButton type="button" onClick={handleClose} aria-label="닫기">
              <CloseIcon />
            </CloseButton>
          </CloseRow>

          <CompareGrid columnCount={selectedItems.length}>
            {selectedItems.map((item, index) => {
              const isPlaying = playingIndex === index;

              return (
                <CompareColumn key={`${item.id}-${index}`}>
                  <StyledSelect
                    value={selectedIds[index] ?? item.id}
                    onChange={(event) =>
                      handleChange(index, event.target.value as string)
                    }
                    IconComponent={ExpandMoreIcon}
                    displayEmpty
                    SelectDisplayProps={{ "aria-label": `비교할 제품 고르기, ${item.title}` }}
                    MenuProps={{ sx: SELECT_MENU_SX }}
                  >
                    {options.map((option) => (
                      <MenuItem key={option.id} value={option.id}>
                        {option.title}
                      </MenuItem>
                    ))}
                  </StyledSelect>

                  <ThumbBox>
                    <StyledThumbImage
                      src={item.imageSrc || "/noimg.png"}
                      alt={item.title}
                      fill
                      sizes="320px"
                    />
                  </ThumbBox>

                  <SoundButton
                    type="button"
                    active={isPlaying ? 1 : 0}
                    aria-pressed={isPlaying}
                    disabled={!item.soundUrl}
                    onClick={() => handleTogglePlay(index, item.soundUrl)}
                  >
                    <svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                      <path d={isPlaying ? "M7 5h4v14H7zM13 5h4v14h-4z" : "M8 5l12 7-12 7z"} />
                    </svg>
                    <span>{item.soundLabel}</span>
                  </SoundButton>

                  {hasAnySource && (
                    <CompareSourceCredit text={item.sourceText} reserveSpace />
                  )}

                  {item.description && (
                    <DescriptionText>{item.description}</DescriptionText>
                  )}
                </CompareColumn>
              );
            })}
          </CompareGrid>
        </ModalWrap>
      </Overlay>
    </Modal>
  );
}

const Overlay = styled(Box)(() => ({
  width: "100%",
  height: "100dvh",
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
  padding: "20px",
  boxSizing: "border-box",
  outline: "none",
}));

type ColumnCountProps = { columnCount: number };
const columnCountOption = {
  shouldForwardProp: (prop: PropertyKey) => prop !== "columnCount",
};

// 창 폭 = 칸 폭 × 제품 수 + 칸 사이 간격 + 좌우 여백(32px × 2)
// 비교할 제품이 1~2개면 칸 크기는 그대로 두고 창만 좁아짐
const getModalWidth = (columnCount: number, columnWidth: number, gap: number) =>
  columnWidth * columnCount + gap * (columnCount - 1) + 64;

const ModalWrap = styled(Box, columnCountOption)<ColumnCountProps>(({ theme, columnCount }) => ({
  width: "100%",
  maxWidth: `${getModalWidth(columnCount, 320, 28)}px`,
  maxHeight: "100%",
  overflowY: "auto",
  padding: "24px 32px 36px",
  boxSizing: "border-box",
  borderRadius: "20px",
  backgroundColor: theme.palette.common.white,

  [theme.breakpoints.down("md")]: {
    maxWidth: `${getModalWidth(columnCount, 300, 16)}px`,
  },
}));

const CloseRow = styled(Box)(() => ({
  display: "flex",
  justifyContent: "flex-end",
}));

const CloseButton = styled("button")(({ theme }) => ({
  width: "44px",
  height: "44px",
  margin: "-8px -16px 0 0",
  padding: 0,
  border: "none",
  borderRadius: "8px",
  background: "transparent",
  color: theme.palette.text.primary,
  cursor: "pointer",
  display: "grid",
  placeItems: "center",
  transition: "background-color .2s ease",

  "@media (hover: hover)": {
    "&:hover": { background: theme.palette.background.subtle },
  },
}));

const CompareGrid = styled(Box, columnCountOption)<ColumnCountProps>(({ theme, columnCount }) => ({
  marginTop: "8px",
  display: "grid",
  gridTemplateColumns: `repeat(${columnCount}, minmax(0, 1fr))`,
  gap: "28px",

  // 태블릿·모바일: 옆으로 밀어서 봄 (창 안쪽 여백까지 채워 다음 제품이 살짝 보이게 함)
  [theme.breakpoints.down("md")]: {
    display: "flex",
    gap: "16px",
    margin: "8px -32px 0",
    padding: "4px 32px 12px",
    overflowX: "auto",
    scrollSnapType: "x mandatory",

    "& > *": {
      // 1개뿐이면 창 폭을 채움
      flex: columnCount === 1 ? "0 0 100%" : "0 0 min(78%, 300px)",
      scrollSnapAlign: "center",
    },
  },
}));

const CompareColumn = styled(Box)(() => ({
  minWidth: 0,
  display: "flex",
  flexDirection: "column",
  gap: "14px",
}));

const StyledSelect = styled(Select)(({ theme }) => ({
  width: "100%",
  height: "48px",
  fontSize: "15px",
  fontWeight: 600,
  letterSpacing: "-0.02em",
  color: theme.palette.text.primary,

  "& .MuiSelect-select": {
    padding: "0 40px 0 16px !important",
  },
  "& .MuiSvgIcon-root": {
    right: "12px",
    fontSize: "20px",
    color: theme.palette.text.primary,
  },
}));

// 바텀시트 브랜드 메뉴와 같은 모양
const SELECT_MENU_SX = {
  "& .MuiPaper-root": {
    marginTop: "4px",
    maxHeight: "320px",
    borderRadius: "12px",
    boxShadow: "0 6px 24px rgba(0, 0, 0, 0.14)",
  },
  "& .MuiMenu-list": { padding: "6px" },
  "& .MuiMenuItem-root": {
    minHeight: "44px",
    padding: "8px 12px",
    borderRadius: "8px",
    fontSize: "15px",
    fontWeight: 500,
    letterSpacing: "-0.02em",
    // 긴 제품·스위치 이름이 잘리지 않게 줄바꿈
    whiteSpace: "normal",
    "&:hover, &.Mui-focusVisible": { backgroundColor: "background.subtle" },
  },
  "& .MuiMenuItem-root.Mui-selected, & .MuiMenuItem-root.Mui-selected:hover, & .MuiMenuItem-root.Mui-selected.Mui-focusVisible":
    { backgroundColor: "secondary.main" },
} as const;

const ThumbBox = styled(Box)(({ theme }) => ({
  position: "relative",
  overflow: "hidden",
  width: "100%",
  aspectRatio: "1 / 1",
  borderRadius: "12px",
  backgroundColor: theme.palette.background.subtle,
}));

const StyledThumbImage = styled(Image)(() => ({
  objectFit: "cover",
}));

const SoundButton = styled("button", {
  shouldForwardProp: (prop) => prop !== "active",
})<{ active?: number }>(({ theme, active }) => ({
  width: "100%",
  height: "52px",
  padding: "0 16px",
  border: "none",
  borderRadius: "8px",
  display: "flex",
  alignItems: "center",
  gap: "10px",
  background: active ? theme.palette.primary.main : theme.palette.secondary.main,
  color: active ? theme.palette.common.white : theme.palette.primary.main,
  fontFamily: "inherit",
  fontSize: "15px",
  fontWeight: 600,
  cursor: "pointer",
  transition: "background-color .2s ease, color .2s ease",

  "& svg": { flexShrink: 0 },

  "& span": {
    minWidth: 0,
    overflow: "hidden",
    textOverflow: "ellipsis",
    whiteSpace: "nowrap",
  },

  "&:disabled": {
    background: theme.palette.grey[100],
    color: theme.palette.grey[600],
    cursor: "not-allowed",
  },
}));

const CompareSourceCredit = styled(SourceCredit)(({ theme }) => ({
  justifyContent: "flex-start",
  fontSize: "14px",
  lineHeight: "22px",
  minHeight: "22px",
  textAlign: "left",

  // 구분선(|)
  "& > [aria-hidden]": { color: theme.palette.grey[500] },
}));

const DescriptionText = styled("p")(({ theme }) => ({
  margin: 0,
  padding: "14px 16px",
  borderRadius: "12px",
  background: theme.palette.background.subtle,
  fontSize: "15px",
  lineHeight: 1.6,
  color: theme.palette.text.secondary,
  whiteSpace: "pre-line",
}));
