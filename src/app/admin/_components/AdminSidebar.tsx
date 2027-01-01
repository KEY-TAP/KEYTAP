"use client";

import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";

import { styled } from "@mui/material/styles";

// mui-icons
import HomeOutlinedIcon from "@mui/icons-material/HomeOutlined";
import AddBoxOutlinedIcon from "@mui/icons-material/AddBoxOutlined";
import LocalOfferOutlinedIcon from "@mui/icons-material/LocalOfferOutlined";
import KeyboardAltOutlinedIcon from "@mui/icons-material/KeyboardAltOutlined";
import PeopleAltOutlinedIcon from "@mui/icons-material/PeopleAltOutlined";

// 로고
import logoImage from "../../../../public/logo.png";

const menuItems = [
  { label: "대시보드", href: "/admin", icon: <HomeOutlinedIcon /> },
  { label: "상품 관리", href: "/admin/products", icon: <AddBoxOutlinedIcon /> },
  { label: "브랜드 관리", href: "/admin/brands", icon: <LocalOfferOutlinedIcon /> },
  { label: "스위치 등록", href: "/admin/switches", icon: <KeyboardAltOutlinedIcon /> },
  { label: "유저 관리", href: "/admin/users", icon: <PeopleAltOutlinedIcon /> },
];

// 등록·수정 화면(/admin/products/register 등)에서도 해당 메뉴를 표시 (대시보드는 주소가 정확히 같을 때만)
const isActiveMenu = (pathname: string, href: string) =>
  pathname === href || (href !== "/admin" && pathname.startsWith(`${href}/`));

export default function AdminSidebar() {
  const pathname = usePathname();

  return (
    <Aside>
      <LogoLink href="/admin">
        <Image src={logoImage} alt="KEYTAP 관리자 홈" priority />
      </LogoLink>
      <Nav aria-label="관리자 메뉴">
        {menuItems.map((item) => {
          const isActive = isActiveMenu(pathname, item.href);

          return (
            <MenuLink key={item.href} href={item.href} isActive={isActive} aria-current={isActive ? "page" : undefined}>
              {item.icon}
              {item.label}
            </MenuLink>
          );
        })}
      </Nav>
    </Aside>
  );
}

// 스타일드 컴포넌트
const Aside = styled("aside")(({ theme }) => ({
  flex: "0 0 232px",
  padding: "24px 16px",
  backgroundColor: theme.palette.background.subtle,

  [theme.breakpoints.down("md")]: { flex: "0 0 auto" },
}));

const LogoLink = styled(Link)({
  height: "44px",
  padding: "0 14px",
  display: "flex",
  alignItems: "center",

  "& img": {
    width: "124px",
    height: "auto",
  },
});

const Nav = styled("nav")({
  marginTop: "24px",
  display: "flex",
  flexDirection: "column",
  gap: "4px",
});

const MenuLink = styled(Link, {
  shouldForwardProp: (prop) => prop !== "isActive",
})<{ isActive: boolean }>(({ theme, isActive }) => ({
  height: "48px",
  padding: "0 14px",
  borderRadius: "8px",
  display: "flex",
  alignItems: "center",
  gap: "12px",
  color: isActive ? theme.palette.primary.main : theme.palette.text.secondary,
  backgroundColor: isActive ? theme.palette.secondary.main : "transparent",
  fontSize: "15px",
  fontWeight: isActive ? 700 : 500,
  transition: "color .2s ease, background-color .2s ease",

  "& svg": { fontSize: "20px" },

  "&:hover": {
    color: theme.palette.primary.main,
    backgroundColor: theme.palette.secondary.main,
  },
}));
