// 회원가입·구글 약관 동의 화면 '보기' 팝업
"use client";

import Link from "next/link";
import { styled } from "@mui/material/styles";
import Dialog from "@mui/material/Dialog";
import CloseIcon from "@mui/icons-material/Close";

import { DIALOG_PAPER_SX, DialogHeading, SubmitButton } from "./formStyles";
import PolicyBlocks from "@/common/components/policy/PolicyBlocks";
import { CONSENT_DETAILS, TERMS_OF_SERVICE, type ConsentDetailName } from "@/constants/policies";

type PolicyDialogProps = {
  // 열린 동의 항목 (null이면 닫힘)
  name: ConsentDetailName | null;
  onClose: () => void;
};

export default function PolicyDialog({ name, onClose }: PolicyDialogProps) {
  const detail = name ? CONSENT_DETAILS[name] : null;

  return (
    <Dialog
      open={Boolean(detail)}
      onClose={onClose}
      maxWidth={false}
      scroll="paper"
      aria-labelledby="policy-dialog-title"
      sx={POLICY_DIALOG_SX}
    >
      {detail && (
        <>
          <TitleRow>
            <DialogHeading id="policy-dialog-title">{detail.title}</DialogHeading>
            <CloseButton type="button" aria-label="닫기" onClick={onClose}>
              <CloseIcon />
            </CloseButton>
          </TitleRow>

          <Content>
            {name === "agreeTerms"
              ? TERMS_OF_SERVICE.articles.map((article) => (
                  <section key={article.id}>
                    <ArticleTitle>{article.title}</ArticleTitle>
                    <PolicyBlocks blocks={article.blocks} variant="dialog" />
                  </section>
                ))
              : detail.blocks && <PolicyBlocks blocks={detail.blocks} variant="dialog" />}

            {detail.fullDocument && (
              <FullDocumentLink href={detail.fullDocument.href} target="_blank" rel="noopener noreferrer">
                {detail.fullDocument.label}
              </FullDocumentLink>
            )}
          </Content>

          <SubmitButton type="button" variant="contained" onClick={onClose} sx={{ flexShrink: 0, mt: "20px" }}>
            확인
          </SubmitButton>
        </>
      )}
    </Dialog>
  );
}

const POLICY_DIALOG_SX = {
  ...DIALOG_PAPER_SX,
  "& .MuiDialog-paper": { ...DIALOG_PAPER_SX["& .MuiDialog-paper"], maxWidth: "560px" },
} as const;

const TitleRow = styled("div")(() => ({
  flexShrink: 0,
  display: "flex",
  alignItems: "flex-start",
  justifyContent: "space-between",
  gap: "12px",
}));

const CloseButton = styled("button")(({ theme }) => ({
  flexShrink: 0,
  width: "44px",
  height: "44px",
  margin: "-8px -12px 0 0",
  padding: 0,
  border: "none",
  borderRadius: "8px",
  background: "transparent",
  color: theme.palette.text.primary,
  cursor: "pointer",
  display: "grid",
  placeItems: "center",
  transition: "background-color .2s ease",

  "@media (hover: hover)": {
    "&:hover": { background: theme.palette.background.subtle },
  },
}));

// 본문만 스크롤되고 제목과 확인 버튼은 늘 보임
const Content = styled("div")(() => ({
  marginTop: "16px",
  overflowY: "auto",
}));

const ArticleTitle = styled("h3")(({ theme }) => ({
  margin: "4px 0 8px",
  fontSize: "15px",
  fontWeight: 700,
  color: theme.palette.text.primary,
}));

const FullDocumentLink = styled(Link)(({ theme }) => ({
  minHeight: "44px",
  display: "inline-flex",
  alignItems: "center",
  fontSize: "15px",
  fontWeight: 600,
  color: theme.palette.primary.main,
  textDecoration: "underline",
  textUnderlineOffset: "3px",
}));
