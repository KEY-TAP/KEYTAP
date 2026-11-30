// 구글 등 소셜 계정으로 처음 로그인했을 때 보여주는 약관 동의 폼
// 동의하면 회원 정보를 만들고 메인으로, 동의하지 않으면 로그아웃
"use client";

import React, { useEffect, useState } from "react";

import { supabase } from "@/lib/supabaseClient";
import { consentSchema, type ConsentFormValues } from "@/schemas/auth/signUpSchema";
import { completeSocialSignUp } from "@/lib/api/auth/completeSocialSignUp";

// 공통 폼 스타일 / 약관 동의
import { Wrap, Form, Title, Field, Label, InputWrap, InputField, SubmitButton } from "../../_component/authFormStyles";
import AgreementFields, { AGREEMENT_NAMES, type AgreementName } from "../../_component/AgreementFields";
import OptionalInfoFields from "../../_component/OptionalInfoFields";

// mui
import { styled } from "@mui/material/styles";
import Typography from "@mui/material/Typography";

type FieldErrors = Partial<Record<keyof ConsentFormValues, string>>;

const initialFormValues: ConsentFormValues = {
  name: "",
  gender: "",
  birthYear: "",
  agreeAge: false,
  agreeTerms: false,
  agreePrivacy: false,
  agreeOptional: false,
  agreeMarketing: false,
};

// zod 결과를 항목별 첫 번째 오류 문구로 정리
const collectErrors = (values: ConsentFormValues): FieldErrors => {
  const result = consentSchema.safeParse(values);
  if (result.success) return {};

  const nextErrors: FieldErrors = {};
  result.error.issues.forEach((issue) => {
    const fieldName = issue.path[0] as keyof ConsentFormValues | undefined;
    if (!fieldName || nextErrors[fieldName]) return;
    nextErrors[fieldName] = issue.message;
  });
  return nextErrors;
};

export default function ConsentForm() {
  const [isReady, setIsReady] = useState(false);
  const [email, setEmail] = useState("");
  const [formValues, setFormValues] = useState<ConsentFormValues>(initialFormValues);
  const [errors, setErrors] = useState<FieldErrors>({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  // 로그인한 소셜 계정 정보 확인: 로그인 안 했으면 로그인 페이지로, 이미 가입을 마쳤으면 메인으로
  useEffect(() => {
    const loadUser = async () => {
      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (!user) {
        window.location.replace("/LoginPage");
        return;
      }

      const { data: userRow } = await supabase.from("users").select("user_id").eq("user_id", user.id).maybeSingle();

      if (userRow) {
        window.location.replace("/MainPage");
        return;
      }

      const metadataName = user.user_metadata?.full_name ?? user.user_metadata?.name ?? "";

      setEmail(user.email ?? "");
      setFormValues((prev) => ({ ...prev, name: typeof metadataName === "string" ? metadataName : "" }));
      setIsReady(true);
    };

    loadUser();
  }, []);

  const updateValues = (nextValues: ConsentFormValues, names: (keyof ConsentFormValues)[]) => {
    setFormValues(nextValues);

    const nextErrors = collectErrors(nextValues);
    setErrors((prev) => {
      const merged = { ...prev };
      names.forEach((name) => {
        merged[name] = nextErrors[name] ?? "";
      });
      return merged;
    });
  };

  const handleNameChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    updateValues({ ...formValues, name: e.target.value }, ["name"]);
  };

  // 성별·출생연도 선택 (추가 정보 동의 오류도 같이 다시 확인)
  const handleOptionalInfoChange = (name: "gender" | "birthYear", value: string) => {
    updateValues({ ...formValues, [name]: value } as ConsentFormValues, [name, "agreeOptional"]);
  };

  const handleAgreeAllChange = (checked: boolean) => {
    const nextValues = { ...formValues };
    AGREEMENT_NAMES.forEach((name) => {
      nextValues[name] = checked;
    });
    updateValues(nextValues, AGREEMENT_NAMES);
  };

  const handleAgreeItemChange = (name: AgreementName, checked: boolean) => {
    updateValues({ ...formValues, [name]: checked }, [name]);
  };

  const onSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    const nextErrors = collectErrors(formValues);
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    setIsSubmitting(true);

    try {
      await completeSocialSignUp(formValues);
      alert("가입이 완료되었습니다.");
      window.location.replace("/MainPage");
    } catch (error) {
      const message = error instanceof Error ? error.message : "가입 처리 중 오류가 발생했습니다.";
      alert(message);
      setIsSubmitting(false);
    }
  };

  // 동의하지 않으면 로그아웃 (다음에 로그인하면 다시 이 화면이 나옴)
  const handleCancel = async () => {
    await supabase.auth.signOut();
    window.location.replace("/MainPage");
  };

  if (!isReady) return null;

  return (
    <Wrap aria-label="약관 동의 폼">
      <Title variant="h2" sx={{ mb: 1.5 }}>
        약관 동의
      </Title>
      <Description>구글 계정으로 처음 오셨어요. Keytap을 이용하려면 아래 내용에 동의해주세요.</Description>

      <Form method="post" onSubmit={onSubmit}>
        {/* 로그인한 구글 계정 (수정 불가) */}
        <Field>
          <Label htmlFor="consent-email">구글 계정</Label>
          <InputWrap>
            <InputField id="consent-email" name="email" fullWidth size="small" value={email} InputProps={{ readOnly: true }} />
          </InputWrap>
        </Field>

        {/* 이름 (구글 이름으로 미리 채움) */}
        <Field>
          <Label htmlFor="consent-name">이름</Label>
          <InputWrap>
            <InputField
              id="consent-name"
              name="name"
              autoComplete="name"
              fullWidth
              placeholder="이름을 입력해주세요."
              size="small"
              value={formValues.name}
              onChange={handleNameChange}
              error={!!errors.name}
              helperText={errors.name}
            />
          </InputWrap>
        </Field>

        {/* 성별·출생연도 (선택) */}
        <OptionalInfoFields
          idPrefix="consent"
          gender={formValues.gender}
          birthYear={formValues.birthYear}
          onChange={handleOptionalInfoChange}
        />

        {/* 약관동의 */}
        <AgreementFields values={formValues} errors={errors} onToggleAll={handleAgreeAllChange} onToggle={handleAgreeItemChange} />

        <SubmitButton type="submit" fullWidth variant="contained" disabled={isSubmitting}>
          {isSubmitting ? "처리 중..." : "동의하고 시작하기"}
        </SubmitButton>

        <CancelButton type="button" onClick={handleCancel} disabled={isSubmitting}>
          동의하지 않고 로그아웃
        </CancelButton>
      </Form>
    </Wrap>
  );
}

// 스타일드 컴포넌트
const Description = styled(Typography)(({ theme }) => ({
  fontSize: "1rem",
  lineHeight: 1.5,
  color: theme.palette.text.secondary,
  marginBottom: "40px",

  [theme.breakpoints.down("md")]: {
    marginBottom: "30px",
  },

  [theme.breakpoints.down("sm")]: {
    marginBottom: "20px",
    fontSize: "0.875rem",
  },
}));

const CancelButton = styled("button")(({ theme }) => ({
  display: "block",
  margin: "16px auto 0",
  padding: "4px 8px",
  border: "none",
  background: "none",
  fontFamily: "inherit",
  fontSize: "0.875rem",
  color: theme.palette.text.secondary,
  textDecoration: "underline",
  cursor: "pointer",

  "&:focus-visible": {
    outline: `2px solid ${theme.palette.primary.main}`,
    outlineOffset: "2px",
  },

  "&:disabled": {
    cursor: "default",
    opacity: 0.6,
  },
}));
