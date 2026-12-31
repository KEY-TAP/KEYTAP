// 사이트 공용 알림 창 (확인 버튼 하나) / 확인 창 (취소 + 실행 버튼)
"use client";

import { useId, useRef } from "react";

import { styled } from "@mui/material/styles";
import Box from "@mui/material/Box";
import Dialog from "@mui/material/Dialog";

import { DIALOG_PAPER_SX, DialogHeading, OutlineButton, SubmitButton } from "@/common/components/form/formStyles";

type AlertDialogProps = {
  open: boolean;
  title?: string;
  message: string;
  // 확인·취소 버튼, 창 바깥, ESC
  onClose: () => void;
  // 넘기면 취소 + 실행 버튼이 나오는 확인 창이 됨
  onConfirm?: () => void;
  confirmLabel?: string;
  // 되돌릴 수 없는 동작이면 실행 버튼을 빨간색으로 표시
  danger?: boolean;
  // 닫히는 효과까지 끝난 뒤
  onExited?: () => void;
};

export default function AlertDialog({
  open,
  title = "알림",
  message,
  onClose,
  onConfirm,
  confirmLabel = "확인",
  danger = false,
  onExited,
}: AlertDialogProps) {
  const id = useId();
  // 창이 열리면 먼저 포커스를 받을 버튼 (알림 창은 확인, 확인 창은 취소)
  const firstButtonRef = useRef<HTMLButtonElement>(null);

  return (
    <Dialog
      open={open}
      onClose={onClose}
      maxWidth={false}
      role="alertdialog"
      aria-labelledby={`${id}-title`}
      aria-describedby={`${id}-message`}
      sx={ALERT_DIALOG_SX}
      // autoFocus가 개발 모드(이중 실행)에서는 풀려서, 다 열린 뒤 한 번 더 맞춤
      slotProps={{ transition: { onEntered: () => firstButtonRef.current?.focus(), onExited } }}
    >
      <DialogHeading id={`${id}-title`}>{title}</DialogHeading>

      <Message id={`${id}-message`}>{message}</Message>

      <Buttons>
        {onConfirm ? (
          <>
            {/* 엔터를 눌러 바로 실행되지 않도록 취소에 먼저 포커스 */}
            <OutlineButton ref={firstButtonRef} autoFocus disableFocusRipple variant="outlined" onClick={onClose}>
              취소
            </OutlineButton>
            <SubmitButton disableFocusRipple variant="contained" color={danger ? "error" : "primary"} onClick={onConfirm}>
              {confirmLabel}
            </SubmitButton>
          </>
        ) : (
          <SubmitButton ref={firstButtonRef} autoFocus disableFocusRipple variant="contained" onClick={onClose}>
            {confirmLabel}
          </SubmitButton>
        )}
      </Buttons>
    </Dialog>
  );
}

const ALERT_DIALOG_SX = {
  ...DIALOG_PAPER_SX,
  "& .MuiDialog-paper": { ...DIALOG_PAPER_SX["& .MuiDialog-paper"], maxWidth: "400px" },
} as const;

const Message = styled("p")(({ theme }) => ({
  margin: "8px 0 0",
  fontSize: "16px",
  lineHeight: 1.6,
  color: theme.palette.text.secondary,
  // 문구 안의 줄바꿈을 그대로 보여주고, 긴 파일 이름은 창 안에서 줄바꿈
  whiteSpace: "pre-line",
  overflowWrap: "anywhere",
}));

const Buttons = styled(Box)({
  marginTop: "24px",
  display: "flex",
  gap: "10px",
});
