// 관리자 목록 화면(상품·브랜드·스위치·유저)이 같이 쓰는 표 스타일
"use client";

import { styled } from "@mui/material/styles";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import IconButton from "@mui/material/IconButton";
import Menu from "@mui/material/Menu";
import MenuItem from "@mui/material/MenuItem";
import MoreVertIcon from "@mui/icons-material/MoreVert";

const ellipsis = {
  minWidth: 0,
  overflow: "hidden",
  textOverflow: "ellipsis",
  whiteSpace: "nowrap",
} as const;

// 상단: 전체 수(왼쪽) + 검색창(오른쪽)
export const TopBar = styled(Box)({
  display: "flex",
  flexWrap: "wrap",
  alignItems: "center",
  justifyContent: "space-between",
  gap: "12px",
});

export const TotalCount = styled("p")(({ theme }) => ({
  margin: 0,
  color: theme.palette.text.primary,
  fontSize: "16px",
  fontWeight: 600,

  "& strong": {
    marginLeft: "4px",
    color: theme.palette.primary.main,
    fontWeight: 700,
  },
}));

// 표 (좁은 화면에서는 옆으로 밀어서 봄)
export const TableArea = styled(Box)(({ theme }) => ({
  marginTop: "16px",

  [theme.breakpoints.down("md")]: {
    overflowX: "auto",

    "& > *": { minWidth: "820px" },
  },
}));

type ColumnsProps = { columns: string };
const columnsOption = { shouldForwardProp: (prop: PropertyKey) => prop !== "columns" };

export const TableHeader = styled("div", columnsOption)<ColumnsProps>(({ theme, columns }) => ({
  display: "grid",
  gridTemplateColumns: columns,
  alignItems: "center",
  columnGap: "16px",
  minHeight: "44px",
  padding: "0 16px",
  borderRadius: "8px",
  color: theme.palette.text.secondary,
  backgroundColor: theme.palette.background.subtle,
  fontSize: "14px",
  fontWeight: 600,
}));

export const TableRow = styled("div", columnsOption)<ColumnsProps>(({ theme, columns }) => ({
  display: "grid",
  gridTemplateColumns: columns,
  alignItems: "center",
  columnGap: "16px",
  minHeight: "68px",
  padding: "0 16px",
  borderBottom: `1px solid ${theme.palette.grey[100]}`,
  color: theme.palette.text.secondary,
  fontSize: "15px",
  lineHeight: 1.5,

  "&:hover": { backgroundColor: theme.palette.background.subtle },
}));

// 이름 칸 (상품명·브랜드명·스위치명·회원 이름)
export const NameText = styled("strong")(({ theme }) => ({
  ...ellipsis,
  color: theme.palette.text.primary,
  fontWeight: 600,
}));

export const DataText = styled("span")({ ...ellipsis });

// 검색 결과가 없을 때
export const EmptyText = styled("p")(({ theme }) => ({
  margin: 0,
  padding: "48px 0",
  color: theme.palette.text.secondary,
  fontSize: "15px",
  textAlign: "center",
}));

// 줄 오른쪽 점 3개 버튼
const MenuIconButton = styled(IconButton)(({ theme }) => ({
  width: "44px",
  height: "44px",
  borderRadius: "8px",
  color: theme.palette.text.secondary,

  "&:hover": { backgroundColor: theme.palette.secondary.main },

  "& svg": { fontSize: "22px" },
}));

export function RowMenuButton({
  label,
  open,
  onClick,
}: {
  label: string;
  open: boolean;
  onClick: (event: React.MouseEvent<HTMLElement>) => void;
}) {
  return (
    <MenuIconButton aria-label={label} aria-haspopup="menu" aria-expanded={open} onClick={onClick}>
      <MoreVertIcon />
    </MenuIconButton>
  );
}

// 점 3개를 눌렀을 때 뜨는 수정·삭제 메뉴
const StyledMenu = styled(Menu)({
  "& .MuiPaper-root": {
    width: "120px",
    borderRadius: "12px",
    boxShadow: "0 6px 24px rgba(0, 0, 0, 0.16)",
  },

  "& .MuiMenu-list": { padding: "6px" },
});

export function RowMenu({
  anchorEl,
  onClose,
  children,
}: {
  anchorEl: HTMLElement | null;
  onClose: () => void;
  children: React.ReactNode;
}) {
  return (
    <StyledMenu
      anchorEl={anchorEl}
      open={Boolean(anchorEl)}
      onClose={onClose}
      anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
      transformOrigin={{ vertical: "top", horizontal: "right" }}
    >
      {children}
    </StyledMenu>
  );
}

export const RowMenuItem = styled(MenuItem, {
  shouldForwardProp: (prop) => prop !== "danger",
})<{ danger?: boolean }>(({ theme, danger }) => ({
  height: "44px",
  padding: "0 14px",
  borderRadius: "8px",
  color: danger ? theme.palette.error.main : theme.palette.text.primary,
  fontSize: "15px",
  fontWeight: 500,
  letterSpacing: "-0.02em",

  "&:hover, &.Mui-focusVisible": { backgroundColor: theme.palette.background.subtle },
}));

// 표 아래 버튼 줄
export const TableActions = styled(Box)({
  display: "flex",
  flexWrap: "wrap",
  justifyContent: "flex-end",
  gap: "10px",
  marginTop: "24px",
});

// 관리자 버튼 (높이 48px)
const AdminButton = styled(Button)({
  height: "48px",
  padding: "0 24px",
  fontSize: "16px",
  letterSpacing: "normal",
  whiteSpace: "nowrap",
});

export const PrimaryButton = styled(AdminButton)(({ theme }) => ({
  color: theme.palette.common.white,
  backgroundColor: theme.palette.primary.main,

  "&:hover": { backgroundColor: theme.palette.primary.dark },

  "&.Mui-disabled": {
    color: theme.palette.grey[600],
    backgroundColor: theme.palette.grey[100],
  },
}));

export const OutlineButton = styled(AdminButton)(({ theme }) => ({
  border: `1px solid ${theme.palette.input.border}`,
  color: theme.palette.text.primary,
  backgroundColor: theme.palette.background.default,

  "&:hover": {
    borderColor: theme.palette.primary.main,
    backgroundColor: theme.palette.background.subtle,
  },

  "&.Mui-disabled": {
    borderColor: theme.palette.grey[200],
    color: theme.palette.grey[500],
  },
}));

// 테두리 없는 버튼 (취소)
export const PlainButton = styled(AdminButton)(({ theme }) => ({
  color: theme.palette.text.secondary,

  "&:hover": { backgroundColor: theme.palette.background.subtle },
}));
