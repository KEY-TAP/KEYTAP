// footer
"use client";

import { useState, useSyncExternalStore } from "react";
import Link from "next/link";
import Image from "next/image";
import logoImage from "../../../public/logo.png";
import githubIcon from "../../../public/github_icon.svg";
import instagramIcon from "../../../public/insta_icon.svg";
import notionIcon from "../../../public/notion_icon.svg";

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
      <FooterInner>
        {/* 왼쪽 */}

        <LeftWrap>
          {/* 로고 */}
          <Link href="/MainPage" style={{ display: "flex", alignItems: "center" }}>
            <Image src={logoImage} alt="KEY-TAP 로고" />
          </Link>

          <OwnerWrap>
            <li>
              <a>황수곤</a>
            </li>
            <li>
              <a>안윤희</a>
            </li>
            <li>
              <a>양원지</a>
            </li>
          </OwnerWrap>

          {/* 약관·처리방침 (처리방침은 쉽게 알아볼 수 있도록 굵게, 개인정보 보호법 시행령 제31조) */}
          <PolicyLinkWrap>
            <li>
              <Link href="/TermsPage">이용약관</Link>
            </li>
            <li>
              <Link href="/PrivacyPage" className="privacy">
                개인정보처리방침
              </Link>
              {isPrivacyRevisionPending && <RevisionBadge>변경 예정</RevisionBadge>}
            </li>
          </PolicyLinkWrap>

          <CopyWrap>Copyright© 2026 Keytap All rights reserved.</CopyWrap>
        </LeftWrap>

        {/* 오른쪽 */}
        <RightWrap>
          <li>
            <a href={GITHUB_URL} target="_blank" rel="noopener noreferrer">
              <Image src={githubIcon} alt="깃허브아이콘" />
            </a>
          </li>
          <li>
            <a href={NOTION_URL} target="_blank" rel="noopener noreferrer">
              <Image src={notionIcon} alt="노션아이콘" />
            </a>
          </li>
          <li>
            <a href="#" onClick={handleInstagramClick}>
              <Image src={instagramIcon} alt="인스타그램아이콘" />
            </a>
          </li>
        </RightWrap>
      </FooterInner>

      <AlertDialog open={isComingSoonOpen} message="준비중입니다." onClose={() => setIsComingSoonOpen(false)} />
    </FooterWrap>
  );
}

// 스타일드 컴포넌트
const FooterWrap = styled("footer")(({ theme }) => ({
  background: theme.palette.background.paper,
  padding: "40px 10% 52px",
  boxSizing: "border-box",

  [theme.breakpoints.down("md")]: {
    padding: "30px 10% 45px",
  },

  [theme.breakpoints.down("sm")]: {
    padding: "26px 5% 36px",
  },
}));

const FooterInner = styled("div")(({ theme }) => ({
  margin: "0 auto",
  display: "flex",
  justifyContent: "space-between",

  [theme.breakpoints.down("md")]: {},

  [theme.breakpoints.down("sm")]: {
    flexDirection: "column",
  },
}));

const LeftWrap = styled("div")(({ theme }) => ({
  display: "flex",
  flexDirection: "column",

  gap: "24px",

  "& img": {
    maxWidth: "140px",
    width: "100%",
    height: "auto",

    marginBottom: "12px",
  },

  [theme.breakpoints.down("md")]: {
    gap: "20px",

    "& img": {
      maxWidth: "120px",
    },
  },

  [theme.breakpoints.down("sm")]: {
    gap: "18px",

    "& img": {
      maxWidth: "100px",
      marginBottom: "10px",
    },
  },
}));

const OwnerWrap = styled("ul")(({ theme }) => ({
  display: "flex",
  alignItems: "center",

  gap: 0,

  "& li": {
    position: "relative",
    display: "inline-flex",
    alignItems: "center",
    paddingRight: "17px",
  },

  "& li + li::before": {
    content: '""',
    display: "block",
    background: "#999",
    width: "1px",
    height: "14px",
    position: "absolute",
    left: "-8px",
    top: "50%",
    transform: "translateY(-50%)",
  },

  "& a": {
    fontSize: "14px",
    fontWeight: 500,
    color: theme.palette.grey[600],
    textDecoration: "none",
  },

  "& a:hover": {
    color: theme.palette.primary.main,
  },

  [theme.breakpoints.down("md")]: {
    "& li": {
      paddingRight: "15px",
    },

    "& li + li::before": {
      height: "13px",
      left: "-7px",
    },

    "& a": {
      fontSize: "14px",
    },
  },

  [theme.breakpoints.down("sm")]: {
    "& li": {
      paddingRight: "13px",
    },

    "& li + li::before": {
      height: "12px",
      left: "-6px",
    },

    "& a": {
      fontSize: "13px",
    },
  },
}));

// 팀원 이름 줄과 같은 모양 (처리방침만 굵고 진하게)
const PolicyLinkWrap = styled(OwnerWrap)(({ theme }) => ({
  "& a.privacy": {
    fontWeight: 700,
    color: theme.palette.grey[800],
  },

  "& a.privacy:hover": {
    color: theme.palette.primary.main,
  },
}));

// 처리방침 링크 옆 "변경 예정" 표시 (개정판 시행 전까지)
const RevisionBadge = styled("span")(({ theme }) => ({
  display: "inline-block",
  marginLeft: "6px",
  padding: "2px 6px",
  borderRadius: "4px",
  backgroundColor: theme.palette.common.white,
  color: theme.palette.primary.main,
  fontSize: "12px",
  fontWeight: 600,
  lineHeight: 1.4,
  verticalAlign: "middle",
}));

const CopyWrap = styled("div")(({ theme }) => ({
  fontSize: "14px",
  fontWeight: 500,
  color: theme.palette.grey[600],
}));

const RightWrap = styled("ul")(({ theme }) => ({
  display: "flex",
  gap: "24px",

  [theme.breakpoints.down("md")]: {
    gap: "20px",
  },

  [theme.breakpoints.down("sm")]: {
    gap: "16px",

    marginTop: "16px",

    "& img": {
      width: "20px",
      height: "20px",
    },
  },
}));
