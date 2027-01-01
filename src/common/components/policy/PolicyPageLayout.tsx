// 개인정보 처리방침·이용약관 페이지 공통 틀
// 제목 → 시행일 → 문서 이동 탭(각 페이지 링크) → 변경 안내(시행 전에만) → 소개 → 목차 → 조항
"use client";

import Link from "next/link";
import { styled } from "@mui/material/styles";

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
      <Title>{policy.title}</Title>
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
            공고일 {notice.announcedDate}, 시행일 {notice.effectiveDate}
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
    </PageWrap>
  );
}

// 위아래·좌우 여백은 MainLayout의 MainWrap에서 줌
const PageWrap = styled("div")(() => ({
  maxWidth: "800px",
  margin: "0 auto",
}));

const Title = styled("h1")(({ theme }) => ({
  margin: 0,
  fontSize: "clamp(30px, 2.5vw, 36px)",
  fontWeight: 700,
  lineHeight: 1.3,
  letterSpacing: "-0.02em",
  color: theme.palette.primary.main,
}));

const EffectiveDate = styled("p")(({ theme }) => ({
  margin: "8px 0 0",
  fontSize: "15px",
  color: theme.palette.text.secondary,
}));

const Tabs = styled("nav")(() => ({
  marginTop: "24px",
  display: "flex",
  flexWrap: "wrap",
  gap: "8px",
}));

const TabLink = styled(Link, { shouldForwardProp: (prop) => prop !== "active" })<{ active: boolean }>(
  ({ theme, active }) => ({
    height: "44px",
    padding: "0 18px",
    display: "inline-flex",
    alignItems: "center",
    borderRadius: "999px",
    backgroundColor: active ? theme.palette.primary.main : theme.palette.background.subtle,
    color: active ? theme.palette.common.white : theme.palette.text.secondary,
    fontSize: "15px",
    fontWeight: 600,
    transition: "background-color .2s ease, color .2s ease",

    "&:hover": active
      ? {}
      : {
          backgroundColor: theme.palette.secondary.main,
          color: theme.palette.primary.main,
        },
  }),
);

// 처리방침 변경 안내 (탭 아래, 시행 전까지 표시)
const Notice = styled("section")(({ theme }) => ({
  marginTop: "28px",
  padding: "24px 28px",
  borderRadius: "16px",
  backgroundColor: theme.palette.secondary.main,
}));

const NoticeTitle = styled("h2")(({ theme }) => ({
  margin: 0,
  fontSize: "18px",
  fontWeight: 700,
  lineHeight: 1.4,
  color: theme.palette.primary.main,
}));

const NoticeDate = styled("p")(({ theme }) => ({
  margin: "4px 0 0",
  fontSize: "14px",
  lineHeight: 1.6,
  color: theme.palette.text.secondary,
}));

const NoticeSummary = styled("p")(({ theme }) => ({
  margin: "14px 0 0",
  fontSize: "15px",
  lineHeight: 1.7,
  color: theme.palette.text.primary,
}));

const NoticeList = styled("ul")(({ theme }) => ({
  margin: "12px 0 0",
  display: "flex",
  flexDirection: "column",
  gap: "8px",
  fontSize: "15px",
  lineHeight: 1.7,
  color: theme.palette.text.primary,

  "& li": {
    display: "flex",
    gap: "14px",
  },
}));

const NoticeArticle = styled("strong")(() => ({
  flex: "none",
  fontWeight: 700,
}));

const Intro = styled("p")(({ theme }) => ({
  margin: "28px 0 0",
  fontSize: "16px",
  lineHeight: 1.75,
  color: theme.palette.text.secondary,
}));

const Toc = styled("nav")(({ theme }) => ({
  marginTop: "32px",
  padding: "24px 28px",
  borderRadius: "16px",
  backgroundColor: theme.palette.background.subtle,
}));

const TocTitle = styled("strong")(({ theme }) => ({
  display: "block",
  marginBottom: "8px",
  fontSize: "16px",
  color: theme.palette.text.primary,
}));

// 두 줄로 나누되, 순서는 왼쪽 줄 위에서 아래로 읽음
const TocList = styled("ol")(({ theme }) => ({
  columns: 2,
  columnGap: "32px",

  "& li": { breakInside: "avoid" },

  "& a": {
    minHeight: "36px",
    display: "flex",
    alignItems: "center",
    fontSize: "15px",
    lineHeight: 1.4,
    color: theme.palette.text.secondary,
    transition: "none",
  },

  "& a:hover": {
    color: theme.palette.primary.main,
    textDecoration: "underline",
    textUnderlineOffset: "3px",
  },

  [theme.breakpoints.down("sm")]: {
    columns: 1,
  },
}));

const Article = styled("section")(() => ({
  marginTop: "48px",
  // 상단 고정 헤더(80px)에 제목이 가리지 않도록
  scrollMarginTop: "100px",
}));

const ArticleTitle = styled("h2")(({ theme }) => ({
  margin: "0 0 12px",
  fontSize: "21px",
  fontWeight: 700,
  lineHeight: 1.4,
  color: theme.palette.text.primary,
}));
