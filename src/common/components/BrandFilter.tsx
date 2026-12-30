// 바텀시트 브랜드 필터 (제목 자리에 들어가는 드롭다운)
"use client";

import { useId, useState } from "react";

// mui
import { styled } from "@mui/material/styles";
import ButtonBase from "@mui/material/ButtonBase";
import Menu from "@mui/material/Menu";
import MenuItem from "@mui/material/MenuItem";
import ArrowDropDownIcon from "@mui/icons-material/ArrowDropDown";

export type BrandOption = {
  id: number;
  name: string;
};

export type BrandFilterProps = {
  options: BrandOption[];
  // null이면 전체 보기
  selectedId: number | null;
  onChange: (brandId: number | null) => void;
};

const ALL_LABEL = "전체";

export default function BrandFilter({
  options,
  selectedId,
  onChange,
}: BrandFilterProps) {
  const [anchorEl, setAnchorEl] = useState<HTMLElement | null>(null);
  const open = Boolean(anchorEl);
  const menuId = useId();

  const selectedName =
    options.find((option) => option.id === selectedId)?.name ?? ALL_LABEL;

  const handleSelect = (brandId: number | null) => {
    onChange(brandId);
    setAnchorEl(null);
  };

  return (
    <>
      <Trigger
        type="button"
        onClick={(e) => setAnchorEl(e.currentTarget)}
        aria-haspopup="true"
        aria-controls={open ? menuId : undefined}
        aria-expanded={open}
      >
        <span>{selectedName}</span>
        <ArrowDropDownIcon />
      </Trigger>

      <StyledMenu
        id={menuId}
        anchorEl={anchorEl}
        open={open}
        onClose={() => setAnchorEl(null)}
        // 메뉴가 열려도 뒤 화면이 스크롤바 너비만큼 밀리지 않게
        disableScrollLock
        anchorOrigin={{ vertical: "bottom", horizontal: "left" }}
        transformOrigin={{ vertical: "top", horizontal: "left" }}
      >
        <MenuItem
          selected={selectedId === null}
          onClick={() => handleSelect(null)}
        >
          {ALL_LABEL}
        </MenuItem>

        {options.map((option) => (
          <MenuItem
            key={option.id}
            selected={selectedId === option.id}
            onClick={() => handleSelect(option.id)}
          >
            {option.name}
          </MenuItem>
        ))}
      </StyledMenu>
    </>
  );
}

// 바텀시트 제목 자리에 들어가는 크기
const Trigger = styled(ButtonBase)(({ theme }) => ({
  display: "inline-flex",
  alignItems: "center",
  gap: "4px",
  height: "44px",
  // 글자는 본문 왼쪽 끝선에 맞추고, 호버 배경만 살짝 바깥으로 나오게
  marginLeft: "-8px",
  padding: "0 8px",
  borderRadius: "8px",
  fontFamily: "inherit",
  fontSize: "22px",
  fontWeight: 700,
  lineHeight: 1.2,
  color: theme.palette.text.primary,
  transition: "background-color .2s ease",

  // 호버는 마우스 환경에서만
  "@media (hover: hover)": {
    "&:hover": {
      backgroundColor: theme.palette.background.subtle,
    },
  },

  "& svg": {
    fontSize: "24px",
    transition: "transform .3s ease",
  },

  // 목록이 열려 있는 동안은 화살표가 위를 향함
  "&[aria-expanded='true'] svg": {
    transform: "rotate(180deg)",
  },

  "@media (prefers-reduced-motion: reduce)": {
    "& svg": { transition: "none" },
  },
}));

const StyledMenu = styled(Menu)(({ theme }) => ({
  "& .MuiPaper-root": {
    marginTop: "4px",
    minWidth: "200px",
    maxHeight: "320px",
    borderRadius: "12px",
    boxShadow: "0 6px 24px rgba(0, 0, 0, 0.14)",
  },

  "& .MuiMenu-list": {
    padding: "6px",
  },

  "& .MuiMenuItem-root": {
    minHeight: "44px",
    padding: "0 12px",
    borderRadius: "8px",
    fontSize: "16px",
    fontWeight: 500,
    letterSpacing: "-0.02em",
    color: theme.palette.text.primary,

    "&:hover, &.Mui-focusVisible": {
      backgroundColor: theme.palette.background.subtle,
    },
  },

  "& .MuiMenuItem-root.Mui-selected, & .MuiMenuItem-root.Mui-selected:hover, & .MuiMenuItem-root.Mui-selected.Mui-focusVisible": {
    backgroundColor: theme.palette.secondary.main,
  },
}));
