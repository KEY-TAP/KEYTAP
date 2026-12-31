// Header
"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";

// supabase
import { supabase } from "@/lib/supabaseClient";

import { showAlert } from "@/store/useDialogStore";

// mui
import AppBar from "@mui/material/AppBar";
import PersonOutlineIcon from "@mui/icons-material/PersonOutline";
import { styled } from "@mui/material/styles";

// 로고
import logoImage from "../../../public/logo.png";

// import Nav from "./Nav";

export default function Header() {
  const router = useRouter();

  const [isLogin, setIsLogin] = useState(false);
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  // 로그인 상태 확인
  useEffect(() => {
    const getCurrentSession = async () => {
      const { data } = await supabase.auth.getSession();

      setIsLogin(!!data.session);
    };

    getCurrentSession();

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setIsLogin(!!session);

      if (!session) {
        setIsMenuOpen(false);
      }
    });

    return () => {
      subscription.unsubscribe();
    };
  }, []);

  const handleAuthClick = async () => {
    if (isLogin) {
      const { error } = await supabase.auth.signOut();

      if (error) {
        await showAlert("로그아웃 중 오류가 발생했습니다.");
        return;
      }

      setIsMenuOpen(false);
      router.push("/MainPage");
      return;
    }

    router.push("/LoginPage");
  };

  const handleUserMenuToggle = () => {
    setIsMenuOpen((prev) => !prev);
  };

  return (
    <HeaderWrap position="sticky" elevation={0}>
      <HeaderInner>
        {/* 로고 */}
        <LogoLink href="/MainPage">
          <Image src={logoImage} alt="KEY-TAP 로고" />
        </LogoLink>

        {/* 네브바 */}
        {/* <Nav /> */}

        {/* 유저 */}
        <UserWrap>
          {isLogin && (
            <UserMenuBox>
              <IconButtonWrap type="button" aria-label="내 메뉴" aria-expanded={isMenuOpen} onClick={handleUserMenuToggle}>
                <PersonOutlineIcon />
              </IconButtonWrap>

              {isMenuOpen && (
                <DropdownMenu>
                  <Link href="/MyPage" onClick={() => setIsMenuOpen(false)}>
                    마이페이지
                  </Link>
                  <Link href="/WishListPage" onClick={() => setIsMenuOpen(false)}>
                    찜목록
                  </Link>
                </DropdownMenu>
              )}
            </UserMenuBox>
          )}

          <TextButton type="button" aria-label={isLogin ? "로그아웃" : "로그인"} onClick={handleAuthClick}>
            {isLogin ? "로그아웃" : "로그인"}
          </TextButton>
        </UserWrap>
      </HeaderInner>
    </HeaderWrap>
  );
}

// 스타일드 컴포넌트
const HeaderWrap = styled(AppBar)(({ theme }) => ({
  background: theme.palette.background.default,
  color: theme.palette.text.primary,
  borderBottom: `1px solid ${theme.palette.grey[100]}`,
}));

// 좌우 여백은 본문과 같게 10% (md 이하 5%)
const HeaderInner = styled("div")(({ theme }) => ({
  height: "80px",
  padding: "0 10%",
  boxSizing: "border-box",

  display: "flex",
  alignItems: "center",
  justifyContent: "space-between",

  [theme.breakpoints.down("md")]: {
    padding: "0 5%",
  },
}));

const LogoLink = styled(Link)({
  display: "flex",
  alignItems: "center",
  minHeight: "44px",

  "& img": {
    width: "140px",
    height: "auto",
    display: "block",
  },
});

// 오른쪽 끝 버튼의 글자가 본문 오른쪽 끝선에 맞도록 안쪽 여백만큼 당김
const UserWrap = styled("div")({
  display: "flex",
  alignItems: "center",
  gap: "4px",
  marginRight: "-16px",
});

const IconButtonWrap = styled("button")(({ theme }) => ({
  width: "44px",
  height: "44px",
  padding: 0,
  border: 0,
  borderRadius: "50%",
  background: "transparent",
  cursor: "pointer",
  display: "grid",
  placeItems: "center",
  color: theme.palette.text.primary,
  transition: "color .3s ease",

  "& svg": {
    fontSize: "26px",
  },

  "&:hover": {
    color: theme.palette.primary.main,
  },
}));

const TextButton = styled("button")(({ theme }) => ({
  height: "44px",
  padding: "0 16px",
  border: 0,
  background: "transparent",
  cursor: "pointer",
  fontFamily: "inherit",
  fontSize: "17px",
  fontWeight: 400,
  letterSpacing: "inherit",
  color: theme.palette.text.primary,
  transition: "color .3s ease",

  "&:hover": {
    color: theme.palette.primary.main,
  },
}));

const UserMenuBox = styled("div")({
  position: "relative",
  display: "flex",
  alignItems: "center",
});

const DropdownMenu = styled("div")(({ theme }) => ({
  position: "absolute",
  top: "50px",
  right: 0,
  zIndex: 10,
  width: "150px",
  padding: "6px",
  boxSizing: "border-box",
  display: "flex",
  flexDirection: "column",
  borderRadius: "12px",
  background: theme.palette.background.paper,
  boxShadow: "0 6px 24px rgba(0, 0, 0, 0.16)",

  "& a": {
    height: "44px",
    padding: "0 14px",
    borderRadius: "8px",
    display: "flex",
    alignItems: "center",
    fontSize: "15px",
    fontWeight: 500,
    color: theme.palette.text.primary,
    textDecoration: "none",
    transition: "color .3s ease, background-color .3s ease",
  },

  "& a:hover": {
    color: theme.palette.primary.main,
    backgroundColor: theme.palette.background.subtle,
  },
}));
