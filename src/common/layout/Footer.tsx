// footer
"use client";

import { useState, useSyncExternalStore } from "react";
import Link from "next/link";
import Image from "next/image";
import logoImage from "../../../public/logo.png";

import { styled } from "@mui/material/styles";
import AlertDialog from "@/app/admin/_common/_components/AlertDialog";
import { isPrivacyPolicyRevisionPending } from "@/constants/policies";

// 처리방침 변경 예정 여부: 서버(빌드)에서는 표시하지 않고, 브라우저에서 현재 시각으로 판단
// (빌드 때 날짜가 고정되면 시행일이 지나도 표시가 남으므로)
const subscribeNothing = () => () => {};
const getRevisionPendingOnServer = () => false;

const GITHUB_URL = "https://github.com/KEY-TAP/KEYTAP";
const NOTION_URL = "https://star-celery-934.notion.site/Keytap-3017ec0bf68b80dcbe46ec71807d32b7?source=copy_link";

export default function Footer() {
  // 인스타그램 계정 준비 전까지 "준비중입니다" 안내 모달만 노출
  const [isComingSoonOpen, setIsComingSoonOpen] = useState(false);

  // 처리방침 개정판 시행 전이면 "변경 예정" 표시
  const isPrivacyRevisionPending = useSyncExternalStore(subscribeNothing, isPrivacyPolicyRevisionPending, getRevisionPendingOnServer);

  const handleInstagramClick = (e: React.MouseEvent<HTMLAnchorElement>) => {
    e.preventDefault();
    setIsComingSoonOpen(true);
  };

  return (
    <FooterWrap>
      {/* 윗줄: 로고 + 바깥 링크 */}
      <FooterRow>
        <LogoLink href="/MainPage">
          <Image src={logoImage} alt="KEY-TAP 로고" />
        </LogoLink>

        <LinkList>
          <li>
            <a href={GITHUB_URL} target="_blank" rel="noopener noreferrer">
              GitHub
            </a>
          </li>
          <li>
            <a href={NOTION_URL} target="_blank" rel="noopener noreferrer">
              Notion
            </a>
          </li>
          <li>
            <a href="#" onClick={handleInstagramClick}>
              Instagram
            </a>
          </li>
        </LinkList>
      </FooterRow>

      {/* 아랫줄: 팀원 · 약관 · 처리방침 / 저작권 */}
      <FooterRow className="bottom">
        <InfoList>
          <li>황수곤, 안윤희, 양원지</li>
          {/* 약관·처리방침 (처리방침은 쉽게 알아볼 수 있도록 굵게, 개인정보 보호법 시행령 제31조) */}
          <li>
            <Link href="/TermsPage">이용약관</Link>
          </li>
          <li>
            <Link href="/PrivacyPage" className="privacy">
              개인정보처리방침
              {isPrivacyRevisionPending && <RevisionBadge>변경 예정</RevisionBadge>}
            </Link>
          </li>
        </InfoList>

        <span>Copyright© 2026 Keytap All rights reserved.</span>
      </FooterRow>

      <AlertDialog open={isComingSoonOpen} message="준비중입니다." onClose={() => setIsComingSoonOpen(false)} />
    </FooterWrap>
  );
}

// 스타일드 컴포넌트
const FooterWrap = styled("footer")(({ theme }) => ({
  background: theme.palette.secondary.main,
  padding: "32px 10% 36px",
  boxSizing: "border-box",
  fontSize: "14px",
  color: theme.palette.text.secondary,

  [theme.breakpoints.down("md")]: {
    padding: "32px 5% 36px",
  },
}));

const FooterRow = styled("div")({
  display: "flex",
  flexWrap: "wrap",
  alignItems: "center",
  justifyContent: "space-between",
  gap: "8px 32px",

  "&.bottom": {
    marginTop: "12px",
    gap: "0 32px",
  },
});

const LogoLink = styled(Link)({
  display: "flex",
  alignItems: "center",

  "& img": {
    width: "120px",
    height: "auto",
    display: "block",
  },
});

// 누르는 영역 44px 이상
const linkStyle = {
  minHeight: "44px",
  display: "flex",
  alignItems: "center",
  textDecoration: "none",
  transition: "color .3s ease",
} as const;

const LinkList = styled("ul")(({ theme }) => ({
  display: "flex",
  flexWrap: "wrap",
  gap: "0 24px",

  "& a": {
    ...linkStyle,
    color: theme.palette.text.secondary,
  },

  "& a:hover": {
    color: theme.palette.primary.main,
  },
}));

const InfoList = styled("ul")(({ theme }) => ({
  display: "flex",
  flexWrap: "wrap",
  alignItems: "center",
  gap: "0 20px",

  "& a": {
    ...linkStyle,
    color: theme.palette.text.secondary,
  },

  "& a.privacy": {
    gap: "6px",
    fontWeight: 700,
    color: theme.palette.text.primary,
  },

  "& a:hover": {
    color: theme.palette.primary.main,
  },
}));

// 처리방침 링크 옆 "변경 예정" 표시 (개정판 시행 전까지)
const RevisionBadge = styled("span")(({ theme }) => ({
  display: "inline-block",
  padding: "2px 6px",
  borderRadius: "4px",
  backgroundColor: theme.palette.common.white,
  color: theme.palette.primary.main,
  fontSize: "12px",
  fontWeight: 600,
  lineHeight: 1.4,
}));
