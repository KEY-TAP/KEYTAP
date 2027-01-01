"use client";

import { useState, type MouseEvent, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { styled } from "@mui/material/styles";
import Box from "@mui/material/Box";
import IconButton from "@mui/material/IconButton";
import Menu from "@mui/material/Menu";
import MenuItem from "@mui/material/MenuItem";

// mui-icons
import NotificationsNoneOutlinedIcon from "@mui/icons-material/NotificationsNoneOutlined";
import KeyboardArrowDownOutlinedIcon from "@mui/icons-material/KeyboardArrowDownOutlined";
import KeyboardArrowUpOutlinedIcon from "@mui/icons-material/KeyboardArrowUpOutlined";
import LogoutOutlinedIcon from "@mui/icons-material/LogoutOutlined";

import { useAdminAuth } from "./AdminAuthContext";
import { supabase } from "@/lib/supabaseClient";
import { showAlert } from "@/store/useDialogStore";

type HeaderProps = {
  title?: ReactNode;
  children?: ReactNode;
  adminName?: string;
  onLogout?: () => void;
};

export default function Header({ title, children, adminName, onLogout }: HeaderProps) {
  const router = useRouter();
  const { adminName: contextAdminName } = useAdminAuth();
  const [anchorEl, setAnchorEl] = useState<HTMLElement | null>(null);

  const isProfileMenuOpen = Boolean(anchorEl);
  const headerTitle = title ?? children;

  // adminName을 직접 넘기면 그 값을 우선 사용하고, 없으면 admin/layout.tsx에서 조회해 내려준 실제 관리자 이름을 사용
  const resolvedAdminName = adminName ?? contextAdminName;
  const adminInitial = resolvedAdminName?.trim() ? Array.from(resolvedAdminName.trim())[0] : "관";

  const handleProfileMenuToggle = (event: MouseEvent<HTMLElement>) => {
    setAnchorEl((prev) => (prev ? null : event.currentTarget));
  };

  const handleProfileMenuClose = () => {
    setAnchorEl(null);
  };

  const handleLogout = async () => {
    handleProfileMenuClose();

    if (onLogout) {
      onLogout();
      return;
    }

    const { error } = await supabase.auth.signOut();

    if (error) {
      await showAlert("로그아웃 중 오류가 발생했습니다.");
      return;
    }

    router.push("/LoginPage");
  };

  return (
    <HeaderWrapper>
      <Title>{headerTitle}</Title>

      <RightArea>
        <NotificationButton type="button" aria-label="알림">
          <NotificationsNoneOutlinedIcon />
        </NotificationButton>

        <ProfileTrigger
          type="button"
          id="admin-profile-button"
          aria-label="관리자 메뉴"
          aria-controls={isProfileMenuOpen ? "admin-profile-menu" : undefined}
          aria-haspopup="true"
          aria-expanded={isProfileMenuOpen ? "true" : undefined}
          isOpen={isProfileMenuOpen}
          onClick={handleProfileMenuToggle}
        >
          <AdminAvatar>{adminInitial}</AdminAvatar>

          {isProfileMenuOpen ? <KeyboardArrowUpOutlinedIcon /> : <KeyboardArrowDownOutlinedIcon />}
        </ProfileTrigger>

        <ProfileMenu
          id="admin-profile-menu"
          anchorEl={anchorEl}
          open={isProfileMenuOpen}
          onClose={handleProfileMenuClose}
          anchorOrigin={{
            vertical: "bottom",
            horizontal: "right",
          }}
          transformOrigin={{
            vertical: "top",
            horizontal: "right",
          }}
        >
          <LogoutItem onClick={handleLogout}>
            <LogoutOutlinedIcon />
            로그아웃
          </LogoutItem>
        </ProfileMenu>
      </RightArea>
    </HeaderWrapper>
  );
}

// 스타일드 컴포넌트

const HeaderWrapper = styled("header")({
  height: "48px",
  marginBottom: "28px",
  display: "flex",
  alignItems: "center",
  justifyContent: "space-between",
  gap: "16px",
});

const Title = styled("h1")(({ theme }) => ({
  margin: 0,
  color: theme.palette.text.primary,
  fontSize: "26px",
  fontWeight: 700,
  lineHeight: 1.3,
  letterSpacing: "-0.02em",
}));

const RightArea = styled(Box)({
  display: "flex",
  alignItems: "center",
  gap: "4px",
});

const NotificationButton = styled(IconButton)(({ theme }) => ({
  width: "44px",
  height: "44px",
  color: theme.palette.text.primary,

  "& svg": { fontSize: "24px" },

  "&:hover": {
    color: theme.palette.primary.main,
    backgroundColor: theme.palette.secondary.main,
  },
}));

const ProfileTrigger = styled("button", {
  shouldForwardProp: (prop) => prop !== "isOpen",
})<{ isOpen: boolean }>(({ theme, isOpen }) => ({
  height: "44px",
  padding: "0 8px",
  border: 0,
  borderRadius: "8px",
  display: "flex",
  alignItems: "center",
  gap: "6px",
  color: theme.palette.text.primary,
  backgroundColor: isOpen ? theme.palette.secondary.main : "transparent",
  cursor: "pointer",
  transition: "background-color .2s ease",

  "& svg": { fontSize: "20px" },

  "&:hover": { backgroundColor: theme.palette.secondary.main },
}));

const AdminAvatar = styled(Box)(({ theme }) => ({
  width: "32px",
  height: "32px",
  borderRadius: "50%",
  display: "grid",
  placeItems: "center",
  color: theme.palette.common.white,
  backgroundColor: theme.palette.primary.main,
  fontSize: "14px",
  fontWeight: 600,
  lineHeight: 1,
}));

const ProfileMenu = styled(Menu)({
  "& .MuiPaper-root": {
    width: "150px",
    marginTop: "6px",
    borderRadius: "12px",
    boxShadow: "0 6px 24px rgba(0, 0, 0, 0.16)",
  },

  "& .MuiList-root": { padding: "6px" },
});

const LogoutItem = styled(MenuItem)(({ theme }) => ({
  height: "44px",
  padding: "0 14px",
  borderRadius: "8px",
  display: "flex",
  alignItems: "center",
  gap: "8px",
  color: theme.palette.text.primary,
  fontSize: "15px",
  fontWeight: 500,
  letterSpacing: "-0.02em",

  "& svg": { fontSize: "18px" },

  "&:hover, &.Mui-focusVisible": { backgroundColor: theme.palette.background.subtle },
}));
