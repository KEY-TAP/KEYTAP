"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";

// schema
import {
  hasPasswordChangeInput,
  profileUpdateSchema,
  withdrawSchema,
  WITHDRAW_CONFIRM_TEXT,
} from "@/schemas/auth/signUpSchema";

// hook
import { useMyProfileQuery } from "@/hooks/auth/useMyProfileQuery";
import { useUpdateMyProfileMutation } from "@/hooks/auth/useUpdateMyProfileMutation";
import { useUpdatePasswordMutation } from "@/hooks/auth/useUpdatePasswordMutation";
import { useWithdrawMutation } from "@/hooks/auth/useWithdrawMutation";
import { showAlert } from "@/store/useDialogStore";

// component
import WithdrawConfirmDialog from "./WithdrawConfirmDialog";
import AgreementFields from "@/common/components/form/AgreementFields";
import OptionalInfoFields from "@/common/components/form/OptionalInfoFields";
import {
  Wrap,
  Title,
  Form,
  Field,
  Label,
  InputField,
  SubmitButton,
  TextLinkButton,
} from "@/common/components/form/formStyles";

// mui
import Box from "@mui/material/Box";
import Typography from "@mui/material/Typography";

// 마이페이지에서 바꿀 수 있는 동의 항목 (만 14세 확인은 가입할 때만)
const PROFILE_AGREEMENT_NAMES = ["agreeTerms", "agreePrivacy", "agreeOptional", "agreeMarketing"] as const;

type ProfileData = {
  email?: string | null;
  name?: string | null;
  gender?: string | null;
  birthYear?: string | null;
  agreeTerms?: boolean | null;
  agreePrivacy?: boolean | null;
  agreeOptional?: boolean | null;
  agreeMarketing?: boolean | null;
  hasPassword?: boolean | null;
};

export default function ProfileForm() {
  const { data: profile, isLoading, isError } = useMyProfileQuery();

  if (isLoading) {
    return <Typography>회원 정보를 불러오는 중입니다.</Typography>;
  }

  if (isError || !profile) {
    return <Typography>회원 정보를 불러오지 못했습니다.</Typography>;
  }

  return <ProfileFormContent profile={profile} />;
}

function ProfileFormContent({ profile }: { profile: ProfileData }) {
  const router = useRouter();

  const updateProfileMutation = useUpdateMyProfileMutation();
  const updatePasswordMutation = useUpdatePasswordMutation();
  const withdrawMutation = useWithdrawMutation();

  const [form, setForm] = useState(() => ({
    email: profile.email ?? "",
    name: profile.name ?? "",
    gender: profile.gender ?? "",
    birthYear: profile.birthYear ?? "",
  }));

  const [passwordForm, setPasswordForm] = useState({
    currentPassword: "",
    password: "",
    passwordConfirm: "",
  });

  const [agreements, setAgreements] = useState(() => ({
    agreeAll: Boolean(profile.agreeTerms && profile.agreePrivacy && profile.agreeOptional && profile.agreeMarketing),
    agreeTerms: Boolean(profile.agreeTerms),
    agreePrivacy: Boolean(profile.agreePrivacy),
    agreeOptional: Boolean(profile.agreeOptional),
    agreeMarketing: Boolean(profile.agreeMarketing),
  }));

  const [withdrawDialogOpen, setWithdrawDialogOpen] = useState(false);
  // 탈퇴 다이얼로그 입력값 (비밀번호 있는 계정은 비밀번호, 없는 계정은 확인 문구)
  const [withdrawInput, setWithdrawInput] = useState("");
  const hasPassword = profile.hasPassword !== false;

  const isSubmitting =
    updateProfileMutation.isPending ||
    updatePasswordMutation.isPending ||
    withdrawMutation.isPending;

  const handleChange =
    (key: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
      setForm((prev) => ({
        ...prev,
        [key]: e.target.value,
      }));
    };

  // 성별·출생연도 선택
  const handleOptionalInfoChange = (key: "gender" | "birthYear", value: string) => {
    setForm((prev) => ({
      ...prev,
      [key]: value,
    }));
  };

  const handlePasswordChange =
    (key: keyof typeof passwordForm) =>
    (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
      setPasswordForm((prev) => ({
        ...prev,
        [key]: e.target.value,
      }));
    };

  const handleAgreeAllChange = (checked: boolean) => {
    setAgreements({
      agreeAll: checked,
      agreeTerms: checked,
      agreePrivacy: checked,
      agreeOptional: checked,
      agreeMarketing: checked,
    });
  };

  const handleAgreeItemChange = (
    name: "agreeTerms" | "agreePrivacy" | "agreeOptional" | "agreeMarketing",
    checked: boolean,
  ) => {
    const nextAgreements = {
      ...agreements,
      [name]: checked,
    };

    const isAllChecked =
      nextAgreements.agreeTerms &&
      nextAgreements.agreePrivacy &&
      nextAgreements.agreeOptional &&
      nextAgreements.agreeMarketing;

    setAgreements({
      ...nextAgreements,
      agreeAll: isAllChecked,
    });
  };

  const getSubmitErrorMessage = (error: unknown) => {
    const message =
      error instanceof Error ? error.message : "회원 정보 수정 중 오류가 발생했습니다.";

    const lowerMessage = message.toLowerCase();

    if (lowerMessage.includes("current password") || lowerMessage.includes("current_password")) {
      return "현재 비밀번호가 올바르지 않습니다.";
    }

    if (
      lowerMessage.includes("same password") ||
      lowerMessage.includes("different from the old password")
    ) {
      return "이전 비밀번호와 똑같습니다.";
    }

    return message;
  };

  const getWithdrawErrorMessage = (error: unknown) => {
    const message = error instanceof Error ? error.message : "회원탈퇴 중 오류가 발생했습니다.";

    if (message.includes("비밀번호") || message.includes("확인 문구")) {
      return message;
    }

    if (message.includes("로그인")) {
      return message;
    }

    return "회원탈퇴 중 오류가 발생했습니다.";
  };

  const handleOpenWithdrawDialog = () => {
    setWithdrawInput("");
    setWithdrawDialogOpen(true);
  };

  const handleCloseWithdrawDialog = () => {
    if (withdrawMutation.isPending) return;

    setWithdrawDialogOpen(false);
    setWithdrawInput("");
  };

  const handleConfirmWithdraw = async () => {
    let payload: { password?: string; confirmText?: string };

    if (hasPassword) {
      const parsedResult = withdrawSchema.safeParse({
        password: withdrawInput,
      });

      if (!parsedResult.success) {
        await showAlert(parsedResult.error.issues[0]?.message ?? "비밀번호를 입력해주세요.");
        return;
      }

      payload = { password: parsedResult.data.password };
    } else {
      if (withdrawInput.trim() !== WITHDRAW_CONFIRM_TEXT) {
        await showAlert(`"${WITHDRAW_CONFIRM_TEXT}"를 정확히 입력해주세요.`);
        return;
      }

      payload = { confirmText: withdrawInput.trim() };
    }

    try {
      await withdrawMutation.mutateAsync(payload);

      await showAlert("회원탈퇴가 완료되었습니다.");
      router.replace("/MainPage");
      router.refresh();
    } catch (error) {
      await showAlert(getWithdrawErrorMessage(error));
    }
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    const parsedResult = profileUpdateSchema.safeParse({
      name: form.name,
      gender: form.gender,
      birthYear: form.birthYear,
      currentPassword: passwordForm.currentPassword,
      password: passwordForm.password,
      passwordConfirm: passwordForm.passwordConfirm,
      agreeTerms: agreements.agreeTerms,
      agreePrivacy: agreements.agreePrivacy,
      agreeOptional: agreements.agreeOptional,
      agreeMarketing: agreements.agreeMarketing,
    });

    if (!parsedResult.success) {
      await showAlert(parsedResult.error.issues[0]?.message ?? "입력값을 확인해주세요.");
      return;
    }

    const values = parsedResult.data;

    const shouldUpdatePassword = hasPasswordChangeInput({
      currentPassword: values.currentPassword,
      password: values.password,
      passwordConfirm: values.passwordConfirm,
    });

    try {
      if (shouldUpdatePassword) {
        await updatePasswordMutation.mutateAsync({
          currentPassword: values.currentPassword,
          password: values.password,
        });
      }

      await updateProfileMutation.mutateAsync({
        name: values.name,
        gender: values.gender,
        birthYear: values.birthYear,
        agreeTerms: values.agreeTerms,
        agreePrivacy: values.agreePrivacy,
        agreeOptional: values.agreeOptional,
        agreeMarketing: values.agreeMarketing,
      });

      // 추가 정보 동의를 해제하면 저장된 성별·출생연도도 지워지므로 화면도 비움
      setForm((prev) => ({
        ...prev,
        name: values.name,
        gender: values.agreeOptional ? values.gender : "",
        birthYear: values.agreeOptional ? values.birthYear : "",
      }));

      if (shouldUpdatePassword) {
        setPasswordForm({
          currentPassword: "",
          password: "",
          passwordConfirm: "",
        });
      }

      await showAlert(
        shouldUpdatePassword
          ? "회원 정보와 비밀번호가 수정되었습니다."
          : "회원 정보가 수정되었습니다.",
      );
    } catch (error) {
      await showAlert(getSubmitErrorMessage(error));
    }
  };

  return (
    <Wrap aria-label="마이페이지 프로필 폼">
      <Title>프로필</Title>

      {/* method="post": 페이지 준비 전에 제출돼도 입력값이 주소창(GET)에 붙지 않도록 */}
      <Form method="post" onSubmit={handleSubmit}>
        <Field>
          <Label requiredMark htmlFor="profile-email">
            아이디
          </Label>
          <InputField id="profile-email" fullWidth size="small" value={form.email} InputProps={{ readOnly: true }} />
        </Field>

        {/* 비밀번호가 없는 계정(Google 등)은 비밀번호 변경 영역을 보여주지 않음 */}
        {hasPassword && (
          <Field>
            <Label htmlFor="profile-current-password">비밀번호</Label>

            <InputField
              id="profile-current-password"
              name="currentPassword"
              fullWidth
              type="password"
              placeholder="현재 비밀번호"
              size="small"
              autoComplete="current-password"
              value={passwordForm.currentPassword}
              onChange={handlePasswordChange("currentPassword")}
            />

            <InputField
              id="profile-password"
              name="password"
              fullWidth
              type="password"
              placeholder="새 비밀번호"
              inputProps={{ "aria-label": "새 비밀번호" }}
              size="small"
              autoComplete="new-password"
              value={passwordForm.password}
              onChange={handlePasswordChange("password")}
            />

            <InputField
              id="profile-password-confirm"
              name="passwordConfirm"
              fullWidth
              type="password"
              placeholder="새 비밀번호 확인"
              inputProps={{ "aria-label": "새 비밀번호 확인" }}
              size="small"
              autoComplete="new-password"
              value={passwordForm.passwordConfirm}
              onChange={handlePasswordChange("passwordConfirm")}
            />
          </Field>
        )}

        <Field>
          <Label requiredMark htmlFor="profile-name">
            이름
          </Label>

          <InputField
            id="profile-name"
            name="name"
            fullWidth
            placeholder="이름"
            size="small"
            value={form.name}
            onChange={handleChange("name")}
          />
        </Field>

        <OptionalInfoFields
          idPrefix="profile"
          gender={form.gender}
          birthYear={form.birthYear}
          onChange={handleOptionalInfoChange}
        />

        <AgreementFields
          names={PROFILE_AGREEMENT_NAMES}
          values={agreements}
          showDetail={false}
          onToggleAll={handleAgreeAllChange}
          onToggle={handleAgreeItemChange}
        />

        <Box sx={{ mt: "12px", display: "flex", flexDirection: "column", alignItems: "center", gap: "4px" }}>
          <SubmitButton type="submit" variant="contained" disabled={isSubmitting}>
            {isSubmitting ? "수정 중..." : "정보수정하기"}
          </SubmitButton>

          <TextLinkButton type="button" onClick={handleOpenWithdrawDialog} disabled={isSubmitting}>
            회원탈퇴
          </TextLinkButton>
        </Box>
      </Form>

      <WithdrawConfirmDialog
        open={withdrawDialogOpen}
        hasPassword={hasPassword}
        value={withdrawInput}
        isPending={withdrawMutation.isPending}
        onClose={handleCloseWithdrawDialog}
        onValueChange={setWithdrawInput}
        onConfirm={handleConfirmWithdraw}
      />
    </Wrap>
  );
}
