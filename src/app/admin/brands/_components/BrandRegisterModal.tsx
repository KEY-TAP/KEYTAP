"use client";

import { useState } from "react";
import { styled } from "@mui/material/styles";
import Box from "@mui/material/Box";
import Dialog from "@mui/material/Dialog";
import IconButton from "@mui/material/IconButton";
import CloseIcon from "@mui/icons-material/Close";
import {
  DIALOG_PAPER_SX,
  DialogHeading,
  Field,
  InputField,
  Label,
  OutlineButton,
  SubmitButton,
} from "@/common/components/form/formStyles";
import { createBrandClient, updateBrandClient } from "@/lib/api/brandsClient";

// 등록 창을 수정에도 같이 씀: 수정 모드에서는 수정할 브랜드(editBrand)를 넘겨받음
interface EditBrand {
  brandId: number;
  brandName: string;
}

interface Props {
  open: boolean; // BrandTable에서 내려주는 모달 열림 상태
  onClose: () => void; // 모달 닫기 함수
  onSuccess: () => void; // 등록·수정 완료 후 콜백 (목록 새로고침용)
  editBrand?: EditBrand; // 있으면 수정 모드 (이름 미리 채움)
  onEditError?: () => void; // 수정 실패 시 콜백 (실패 안내용)
}

export default function BrandRegisterModal({ open, onClose, onSuccess, editBrand, onEditError }: Props) {
  const isEdit = editBrand !== undefined;
  const initialName = editBrand?.brandName ?? "";

  const [brandName, setBrandName] = useState(initialName);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async () => {
    if (!brandName.trim()) return; // 공백만 있으면 실행 안 함

    if (editBrand) {
      if (loading) return; // 엔터 연속 입력 시 중복 요청 방지

      setLoading(true);
      try {
        await updateBrandClient(editBrand.brandId, brandName.trim());
        onSuccess(); // 부모에게 수정 완료 알림
      } catch {
        onEditError?.();
      } finally {
        setLoading(false);
      }
      return;
    }

    setLoading(true);
    try {
      await createBrandClient(brandName.trim());
      setBrandName(""); // 입력값 초기화
      onSuccess(); // 부모에게 등록 완료 알림
    } finally {
      setLoading(false);
    }
  };

  // 버튼 문구: 등록/수정 + 요청 중 표시
  const submitLabel = isEdit ? (loading ? "수정 중..." : "수정") : loading ? "등록 중..." : "등록";

  const handleClose = () => {
    setBrandName(initialName); // 닫을 때 입력값 초기화 (수정 모드는 원래 이름으로)
    onClose();
  };

  return (
    // 창 바깥을 누르거나 ESC를 누르면 닫힘
    <Dialog open={open} onClose={handleClose} sx={BRAND_DIALOG_SX} aria-labelledby="brand-dialog-title">
      <DialogHeader>
        <DialogHeading id="brand-dialog-title">{isEdit ? "브랜드 수정" : "브랜드 등록"}</DialogHeading>
        <CloseButton aria-label="닫기" onClick={handleClose}>
          <CloseIcon />
        </CloseButton>
      </DialogHeader>

      <Field sx={{ mt: "16px" }}>
        <Label htmlFor="brand-name">브랜드명</Label>
        <InputField
          id="brand-name"
          fullWidth
          placeholder="브랜드명을 입력해주세요."
          value={brandName}
          onChange={(e) => setBrandName(e.target.value)}
          // 엔터 키로도 등록·수정 가능
          onKeyDown={(e) => e.key === "Enter" && handleSubmit()}
        />
      </Field>

      <Buttons>
        <OutlineButton variant="outlined" onClick={handleClose}>
          취소
        </OutlineButton>
        <SubmitButton variant="contained" onClick={handleSubmit} disabled={loading}>
          {submitLabel}
        </SubmitButton>
      </Buttons>
    </Dialog>
  );
}

const BRAND_DIALOG_SX = [DIALOG_PAPER_SX, { "& .MuiDialog-paper": { maxWidth: "440px" } }];

const DialogHeader = styled(Box)({
  display: "flex",
  alignItems: "center",
  justifyContent: "space-between",
});

const CloseButton = styled(IconButton)(({ theme }) => ({
  width: "44px",
  height: "44px",
  marginRight: "-12px",
  borderRadius: "8px",
  color: theme.palette.text.primary,
}));

const Buttons = styled(Box)({
  display: "flex",
  gap: "10px",
  marginTop: "24px",
});
