// showAlert·showConfirm으로 부른 창을 그리는 곳 (provider.tsx에서 한 번만 사용)
"use client";

import AlertDialog from "./AlertDialog";
import { useDialogStore } from "@/store/useDialogStore";

export default function DialogHost() {
  const { isOpen, current, close, showNext } = useDialogStore();

  if (!current) return null;

  return (
    <AlertDialog
      open={isOpen}
      title={current.title}
      message={current.message}
      confirmLabel={current.confirmLabel}
      danger={current.danger}
      onClose={() => close(false)}
      onConfirm={current.confirmLabel ? () => close(true) : undefined}
      onExited={showNext}
    />
  );
}
