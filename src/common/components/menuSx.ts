// 선택 목록을 펼쳤을 때의 모양 (비교 창 제품 고르기, 성별·출생연도)
// 바텀시트 브랜드 메뉴(BrandFilter)와 같은 모양
export const SELECT_MENU_SX = {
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
    // 긴 이름이 잘리지 않게 줄바꿈
    whiteSpace: "normal",
    "&:hover, &.Mui-focusVisible": { backgroundColor: "background.subtle" },
  },
  "& .MuiMenuItem-root.Mui-selected, & .MuiMenuItem-root.Mui-selected:hover, & .MuiMenuItem-root.Mui-selected.Mui-focusVisible":
    { backgroundColor: "secondary.main" },
} as const;
