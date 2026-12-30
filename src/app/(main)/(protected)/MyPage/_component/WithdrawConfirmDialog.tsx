// 회원탈퇴 다이얼로그

"use client";

import React from "react";

// mui
import { styled } from "@mui/material/styles";
import Dialog from "@mui/material/Dialog";
import Box from "@mui/material/Box";

import {
  DIALOG_PAPER_SX,
  DialogHeading,
  InputField,
  OutlineButton,
  SubmitButton,
} from "@/common/components/form/formStyles";
import { WITHDRAW_CONFIRM_TEXT } from "@/schemas/auth/signUpSchema";

type WithdrawConfirmDialogProps = {
  open: boolean;
  // 비밀번호가 있는 계정이면 비밀번호, 없는 계정(Google 등)이면 확인 문구를 입력받음
  hasPassword: boolean;
  value: string;
  isPending: boolean;
  onClose: () => void;
  onValueChange: (value: string) => void;
  onConfirm: () => void | Promise<void>;
};

export default function WithdrawConfirmDialog({
  open,
  hasPassword,
  value,
  isPending,
  onClose,
  onValueChange,
  onConfirm,
}: WithdrawConfirmDialogProps) {
  const handleClose = () => {
    if (isPending) return;

    onClose();
  };

  const handleConfirm = () => {
    if (isPending) return;

    void onConfirm();
  };

  return (
    <Dialog open={open} onClose={handleClose} maxWidth={false} aria-labelledby="withdraw-dialog-title" sx={WITHDRAW_DIALOG_SX}>
      <DialogHeading id="withdraw-dialog-title">회원탈퇴</DialogHeading>

      <DialogText>
        {hasPassword
          ? "비밀번호를 재확인 후 탈퇴하시겠습니까?"
          : `탈퇴하시려면 "${WITHDRAW_CONFIRM_TEXT}"를 입력해주세요.`}
      </DialogText>

      <InputField
        id="withdraw-password"
        name="withdrawPassword"
        fullWidth
        type={hasPassword ? "password" : "text"}
        placeholder={hasPassword ? "현재 비밀번호" : WITHDRAW_CONFIRM_TEXT}
        inputProps={{ "aria-label": hasPassword ? "현재 비밀번호" : "탈퇴 확인 문구" }}
        size="small"
        autoComplete={hasPassword ? "current-password" : "off"}
        value={value}
        disabled={isPending}
        onChange={(e) => onValueChange(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === "Enter") {
            e.preventDefault();
            handleConfirm();
          }
        }}
      />

      <ButtonRow>
        <OutlineButton type="button" variant="outlined" onClick={handleClose} disabled={isPending}>
          아니오
        </OutlineButton>

        {/* 되돌릴 수 없는 동작이라 빨간색으로 구분 */}
        <SubmitButton type="button" variant="contained" color="error" onClick={handleConfirm} disabled={isPending}>
          {isPending ? "처리 중..." : "예"}
        </SubmitButton>
      </ButtonRow>
    </Dialog>
  );
}

const WITHDRAW_DIALOG_SX = {
  ...DIALOG_PAPER_SX,
  "& .MuiDialog-paper": { ...DIALOG_PAPER_SX["& .MuiDialog-paper"], maxWidth: "440px" },
} as const;

const DialogText = styled("p")(({ theme }) => ({
  margin: "8px 0 16px",
  fontSize: "16px",
  lineHeight: 1.6,
  color: theme.palette.text.secondary,
}));

const ButtonRow = styled(Box)(() => ({
  marginTop: "20px",
  display: "flex",
  gap: "10px",
}));
