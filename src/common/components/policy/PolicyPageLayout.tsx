// 개인정보 처리방침·이용약관 페이지 공통 틀
// 제목 → 시행일 → 문서 이동 탭(각 페이지 링크) → 변경 안내(시행 전에만) → 소개 → 목차 → 조항
"use client";

import Link from "next/link";
import { styled } from "@mui/material/styles";
import Typography from "@mui/material/Typography";

import PolicyBlocks from "./PolicyBlocks";
import type { PolicyDocument, PolicyRevisionNotice } from "@/constants/policies";

type PolicyKind = "terms" | "privacy";

const POLICY_TABS: { kind: PolicyKind; href: string; label: string }[] = [
  { kind: "terms", href: "/TermsPage", label: "이용약관" },
  { kind: "privacy", href: "/PrivacyPage", label: "개인정보 처리방침" },
];

type PolicyPageLayoutProps = {
  kind: PolicyKind;
  policy: PolicyDocument;
  // 처리방침 변경 공지 (시행 전에만 넘겨받음)
  notice?: PolicyRevisionNotice;
};

export default function PolicyPageLayout({ kind, policy, notice }: PolicyPageLayoutProps) {
  return (
    <PageWrap>
      <Inner>
        <Title as="h1">{policy.title}</Title>
        <EffectiveDate>시행일 {policy.effectiveDate}</EffectiveDate>

        <Tabs aria-label="약관 문서">
          {POLICY_TABS.map((tab) => (
            <TabLink
              key={tab.kind}
              href={tab.href}
              active={tab.kind === kind}
              aria-current={tab.kind === kind ? "page" : undefined}
            >
              {tab.label}
            </TabLink>
          ))}
        </Tabs>

        {notice && (
          <Notice aria-label={notice.title}>
            <NoticeTitle>{notice.title}</NoticeTitle>
            <NoticeDate>
              공고일 {notice.announcedDate} · 시행일 {notice.effectiveDate}
            </NoticeDate>
            <NoticeSummary>{notice.summary}</NoticeSummary>
            <NoticeList>
              {notice.changes.map((change) => (
                <li key={change.article}>
                  <NoticeArticle>{change.article}</NoticeArticle>
                  <span>{change.text}</span>
                </li>
              ))}
            </NoticeList>
          </Notice>
        )}

        {policy.intro && <Intro>{policy.intro}</Intro>}

        <Toc aria-label="목차">
          <TocTitle>목차</TocTitle>
          <TocList>
            {policy.articles.map((article) => (
              <li key={article.id}>
                <a href={`#${article.id}`}>{article.title}</a>
              </li>
            ))}
          </TocList>
        </Toc>

        {policy.articles.map((article) => (
          <Article key={article.id} id={article.id}>
            <ArticleTitle>{article.title}</ArticleTitle>
            <PolicyBlocks blocks={article.blocks} />
          </Article>
        ))}
      </Inner>
    </PageWrap>
  );
}

const PageWrap = styled("div")(({ theme }) => ({
  padding: "60px 5% 180px",

  [theme.breakpoints.down("md")]: {
    padding: "50px 5% 140px",
  },

  [theme.breakpoints.down("sm")]: {
    padding: "32px 16px 100px",
  },
}));

const Inner = styled("div")(() => ({
  maxWidth: "800px",
  margin: "0 auto",
}));

// 회원가입 화면 제목과 같은 크기
const Title = styled(Typography)(({ theme }) => ({
  margin: "0 0 12px",
  textAlign: "center",
  fontWeight: 500,
  fontSize: "2rem",

  [theme.breakpoints.down("md")]: {
    fontSize: "1.75rem",
  },

  [theme.breakpoints.down("sm")]: {
    marginBottom: "8px",
    fontSize: "1.3rem",
  },
}));

const EffectiveDate = styled("p")(({ theme }) => ({
  margin: "0 0 40px",
  textAlign: "center",
  fontSize: "14px",
  color: theme.palette.grey[600],

  [theme.breakpoints.down("sm")]: {
    marginBottom: "24px",
    fontSize: "12px",
  },
}));

const Tabs = styled("nav")(({ theme }) => ({
  display: "flex",
  justifyContent: "center",
  gap: "8px",
  margin: "0 0 40px",

  [theme.breakpoints.down("sm")]: {
    marginBottom: "24px",
  },
}));

const TabLink = styled(Link, { shouldForwardProp: (prop) => prop !== "active" })<{ active: boolean }>(
  ({ theme, active }) => ({
    minWidth: "120px",
    height: "40px",
    padding: "0 16px",
    display: "inline-flex",
    alignItems: "center",
    justifyContent: "center",
    borderRadius: "5px",
    border: `1px solid ${active ? theme.palette.primary.main : theme.palette.grey[200]}`,
    backgroundColor: active ? theme.palette.primary.main : theme.palette.background.default,
    color: active ? theme.palette.common.white : theme.palette.grey[700],
    fontSize: "15px",
    fontWeight: 500,

    "&:hover": {
      borderColor: theme.palette.primary.main,
      color: active ? theme.palette.common.white : theme.palette.primary.main,
    },

    [theme.breakpoints.down("sm")]: {
      flex: 1,
      minWidth: 0,
      height: "36px",
      fontSize: "13px",
    },
  }),
);

// 처리방침 변경 안내 (탭 아래, 시행 전까지 표시)
const Notice = styled("section")(({ theme }) => ({
  margin: "0 0 40px",
  padding: "24px",
  border: `1px solid ${theme.palette.grey[200]}`,
  borderRadius: "5px",
  backgroundColor: theme.palette.background.subtle,
}));

const NoticeTitle = styled("p")(({ theme }) => ({
  margin: "0 0 6px",
  fontSize: "17px",
  fontWeight: 600,
  color: theme.palette.primary.main,
}));

const NoticeDate = styled("p")(({ theme }) => ({
  margin: "0 0 16px",
  fontSize: "14px",
  color: theme.palette.grey[700],
}));

const NoticeSummary = styled("p")(({ theme }) => ({
  margin: "0 0 10px",
  fontSize: "15px",
  lineHeight: 1.7,
  color: theme.palette.grey[800],
}));

const NoticeList = styled("ul")(({ theme }) => ({
  fontSize: "15px",
  lineHeight: 1.7,
  color: theme.palette.grey[700],

  "& li": {
    display: "flex",
    gap: "8px",
  },
}));

const NoticeArticle = styled("span")(({ theme }) => ({
  flex: "none",
  minWidth: "52px",
  fontWeight: 600,
  color: theme.palette.grey[800],
}));

const Intro = styled("p")(({ theme }) => ({
  margin: "0 0 28px",
  fontSize: "15px",
  lineHeight: 1.7,
  color: theme.palette.grey[700],

  [theme.breakpoints.down("sm")]: {
    fontSize: "13px",
  },
}));

const Toc = styled("nav")(({ theme }) => ({
  margin: "0 0 44px",
  padding: "20px 24px",
  borderRadius: "5px",
  backgroundColor: theme.palette.background.subtle,

  [theme.breakpoints.down("sm")]: {
    marginBottom: "28px",
    padding: "16px",
  },
}));

const TocTitle = styled("strong")(({ theme }) => ({
  display: "block",
  marginBottom: "10px",
  fontSize: "15px",
  color: theme.palette.grey[800],
}));

const TocList = styled("ol")(({ theme }) => ({
  display: "grid",
  gridTemplateColumns: "1fr 1fr",
  gap: "6px 24px",

  "& a": {
    fontSize: "14px",
    color: theme.palette.grey[700],
  },

  "& a:hover": {
    color: theme.palette.primary.main,
  },

  [theme.breakpoints.down("sm")]: {
    gridTemplateColumns: "1fr",

    "& a": { fontSize: "13px" },
  },
}));

const Article = styled("section")(({ theme }) => ({
  margin: "0 0 40px",
  // 상단 고정 헤더에 제목이 가리지 않도록
  scrollMarginTop: "100px",

  [theme.breakpoints.down("md")]: {
    scrollMarginTop: "90px",
  },

  [theme.breakpoints.down("sm")]: {
    marginBottom: "32px",
    scrollMarginTop: "84px",
  },
}));

const ArticleTitle = styled("h2")(({ theme }) => ({
  margin: "0 0 14px",
  paddingBottom: "10px",
  borderBottom: `1px solid ${theme.palette.grey[200]}`,
  fontSize: "1.125rem",
  fontWeight: 700,
  letterSpacing: "-0.02em",
  color: theme.palette.grey[800],

  [theme.breakpoints.down("sm")]: {
    fontSize: "1rem",
  },
}));
