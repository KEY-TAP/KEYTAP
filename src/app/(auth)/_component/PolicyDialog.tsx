// 회원가입·구글 약관 동의 화면 '보기' 팝업
// (마이페이지 회원탈퇴 다이얼로그와 같은 제목·여백·버튼 스타일)
"use client";

import Link from "next/link";
import { styled } from "@mui/material/styles";
import Dialog from "@mui/material/Dialog";
import DialogTitle from "@mui/material/DialogTitle";
import DialogContent from "@mui/material/DialogContent";
import DialogActions from "@mui/material/DialogActions";
import Button from "@mui/material/Button";
import IconButton from "@mui/material/IconButton";
import CloseIcon from "@mui/icons-material/Close";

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
    <WhiteDialog open={Boolean(detail)} onClose={onClose} fullWidth maxWidth="sm" scroll="paper" aria-labelledby="policy-dialog-title">
      {detail && (
        <>
          <PolicyDialogTitle id="policy-dialog-title">
            {detail.title}
            <CloseButton aria-label="닫기" onClick={onClose} size="small">
              <CloseIcon fontSize="small" />
            </CloseButton>
          </PolicyDialogTitle>

          <PolicyDialogContent dividers>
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
          </PolicyDialogContent>

          <PolicyDialogActions>
            <DialogConfirmButton type="button" onClick={onClose}>
              확인
            </DialogConfirmButton>
          </PolicyDialogActions>
        </>
      )}
    </WhiteDialog>
  );
}

// 팝업 배경은 흰색 (MUI 기본 paper 배경은 theme의 background.paper 연한 회보라색)
const WhiteDialog = styled(Dialog)(({ theme }) => ({
  "& .MuiDialog-paper": {
    backgroundColor: theme.palette.background.default,
    backgroundImage: "none",
  },
}));

const PolicyDialogTitle = styled(DialogTitle)(({ theme }) => ({
  display: "flex",
  alignItems: "center",
  justifyContent: "space-between",
  gap: "12px",
  fontSize: "1.125rem",
  fontWeight: 700,
  color: theme.palette.grey[900],
  padding: "24px 24px 12px",

  [theme.breakpoints.down("sm")]: {
    padding: "20px 20px 10px",
    fontSize: "1rem",
  },
}));

const CloseButton = styled(IconButton)(({ theme }) => ({
  color: theme.palette.grey[600],
  marginRight: "-6px",
}));

const PolicyDialogContent = styled(DialogContent)(({ theme }) => ({
  padding: "16px 24px 8px",
  borderColor: theme.palette.grey[100],

  [theme.breakpoints.down("sm")]: {
    padding: "14px 20px 6px",
  },
}));

const ArticleTitle = styled("h3")(({ theme }) => ({
  margin: "4px 0 8px",
  fontSize: "14px",
  fontWeight: 700,
  color: theme.palette.grey[800],
}));

const FullDocumentLink = styled(Link)(({ theme }) => ({
  display: "inline-block",
  margin: "4px 0 12px",
  fontSize: "14px",
  color: theme.palette.primary.main,
  textDecoration: "underline",
  textUnderlineOffset: "3px",

  [theme.breakpoints.down("sm")]: {
    fontSize: "13px",
  },
}));

const PolicyDialogActions = styled(DialogActions)(({ theme }) => ({
  padding: "16px 24px 24px",

  [theme.breakpoints.down("sm")]: {
    padding: "14px 20px 20px",
  },
}));

const DialogConfirmButton = styled(Button)(({ theme }) => ({
  minWidth: "80px",
  height: "40px",
  borderRadius: "5px",
  color: "#FFFFFF",
  backgroundColor: theme.palette.primary.main,
  boxShadow: "none",

  "&:hover": {
    boxShadow: "none",
    backgroundColor: theme.palette.primary.dark,
  },
}));
