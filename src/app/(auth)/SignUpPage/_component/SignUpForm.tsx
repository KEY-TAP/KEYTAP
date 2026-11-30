"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";

// schema / hook
import { signUpSchema, type SignUpFormValues } from "@/schemas/auth/signUpSchema";
import { useSignUpMutation } from "@/hooks/auth/useSignUpMutation";

// 공통 폼 스타일 / 약관 동의
import { Wrap, Form, Title, Field, Label, InputWrap, InputField, SubmitButton } from "../../_component/authFormStyles";
import AgreementFields, { AGREEMENT_NAMES, type AgreementName } from "../../_component/AgreementFields";

// mui
import InputAdornment from "@mui/material/InputAdornment";
import IconButton from "@mui/material/IconButton";

// mui-icons
import VisibilityOffOutlinedIcon from "@mui/icons-material/VisibilityOffOutlined";
import VisibilityOutlinedIcon from "@mui/icons-material/VisibilityOutlined";

type FieldErrors = Partial<Record<keyof SignUpFormValues, string>>;

const initialFormValues: SignUpFormValues = {
  email: "",
  password: "",
  passwordConfirm: "",
  name: "",
  agreeAge: false,
  agreeTerms: false,
  agreePrivacy: false,
  agreeMarketing: false,
};

export default function SignUpForm() {
  const router = useRouter();

  const [showPw, setShowPw] = useState(false);
  const [showPw2, setShowPw2] = useState(false);

  const [formValues, setFormValues] = useState<SignUpFormValues>(initialFormValues);
  const [errors, setErrors] = useState<FieldErrors>({});

  const signUpMutation = useSignUpMutation();

  const handleChange =
    (name: keyof SignUpFormValues) => (e: React.ChangeEvent<HTMLInputElement>) => {
      const value = e.target.type === "checkbox" ? e.target.checked : e.target.value;

      const nextValues = {
        ...formValues,
        [name]: value,
      } as SignUpFormValues;

      setFormValues(nextValues);

      validateField(name, nextValues);

      if (name === "password" || name === "passwordConfirm") {
        validateField("passwordConfirm", nextValues);
      }
    };

  const handleAgreeAllChange = (checked: boolean) => {
    const nextValues = { ...formValues };
    AGREEMENT_NAMES.forEach((name) => {
      nextValues[name] = checked;
    });

    setFormValues(nextValues);

    AGREEMENT_NAMES.forEach((name) => validateAgreementField(name, nextValues));
  };

  const handleAgreeItemChange = (name: AgreementName, checked: boolean) => {
    const nextValues = {
      ...formValues,
      [name]: checked,
    };

    setFormValues(nextValues);

    validateAgreementField(name, nextValues);
  };

  const validateField = (name: keyof SignUpFormValues, nextValues: SignUpFormValues) => {
    const result = signUpSchema.safeParse(nextValues);

    if (result.success) {
      setErrors((prev) => ({
        ...prev,
        [name]: "",
        ...(name === "password" ? { passwordConfirm: "" } : {}),
      }));
      return;
    }

    const nextErrors: Partial<Record<keyof SignUpFormValues, string>> = {};

    result.error.issues.forEach((issue) => {
      const fieldName = issue.path[0] as keyof SignUpFormValues | undefined;

      if (!fieldName) return;
      if (nextErrors[fieldName]) return;

      nextErrors[fieldName] = issue.message;
    });

    setErrors((prev) => ({
      ...prev,
      [name]: nextErrors[name] ?? "",
      ...(name === "password" || name === "passwordConfirm"
        ? { passwordConfirm: nextErrors.passwordConfirm ?? "" }
        : {}),
    }));
  };

  const validateAgreementField = (name: AgreementName, nextValues: SignUpFormValues) => {
    const result = signUpSchema.safeParse(nextValues);

    if (result.success) {
      setErrors((prev) => ({
        ...prev,
        [name]: "",
      }));
      return;
    }

    const nextErrors: Partial<Record<keyof SignUpFormValues, string>> = {};

    result.error.issues.forEach((issue) => {
      const fieldName = issue.path[0] as keyof SignUpFormValues | undefined;

      if (!fieldName) return;
      if (nextErrors[fieldName]) return;

      nextErrors[fieldName] = issue.message;
    });

    setErrors((prev) => ({
      ...prev,
      [name]: nextErrors[name] ?? "",
    }));
  };

  const validateForm = () => {
    const result = signUpSchema.safeParse(formValues);

    if (result.success) {
      setErrors({});
      return true;
    }

    const nextErrors: FieldErrors = {};

    result.error.issues.forEach((issue) => {
      const fieldName = issue.path[0] as keyof SignUpFormValues | undefined;

      if (!fieldName) return;
      if (nextErrors[fieldName]) return;

      nextErrors[fieldName] = issue.message;
    });

    setErrors(nextErrors);
    return false;
  };

  const onSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    const isValid = validateForm();
    if (!isValid) return;

    try {
      const result = await signUpMutation.mutateAsync(formValues);

      if (!result.hasSession) {
        alert("회원가입은 완료되었지만 로그인 세션을 가져오지 못했습니다. 다시 로그인해주세요.");
        router.push("/LoginPage");
        return;
      }

      alert("회원가입이 완료되었습니다.");
      // 페이지를 새로 불러오며 이동 (로그인 쿠키가 반영된 상태로 서버가 다시 그림)
      window.location.replace("/MainPage");
    } catch (error) {
      const message = error instanceof Error ? error.message : "회원가입 중 오류가 발생했습니다.";

      alert(message);
    }
  };

  return (
    <Wrap aria-label="회원가입 폼">
      <Title variant="h2">회원가입</Title>

      {/* method="post": 페이지 준비 전에 제출돼도 입력값이 주소창(GET)에 붙지 않도록 */}
      <Form method="post" onSubmit={onSubmit}>
        {/* 아이디 */}
        <Field>
          <Label htmlFor="signup-email">아이디</Label>
          <InputWrap>
            <InputField
              id="signup-email"
              name="email"
              type="email"
              autoComplete="email"
              fullWidth
              placeholder="이메일을 입력해주세요."
              size="small"
              value={formValues.email}
              onChange={handleChange("email")}
              error={!!errors.email}
              helperText={errors.email}
            />
          </InputWrap>
        </Field>

        {/* 비밀번호 */}
        <Field>
          <Label htmlFor="signup-password">비밀번호</Label>
          <InputWrap>
            <InputField
              id="signup-password"
              name="password"
              autoComplete="new-password"
              fullWidth
              placeholder="비밀번호를 입력해주세요."
              size="small"
              type={showPw ? "text" : "password"}
              value={formValues.password}
              onChange={handleChange("password")}
              error={!!errors.password}
              helperText={errors.password}
              InputProps={{
                endAdornment: (
                  <InputAdornment position="end">
                    <IconButton
                      aria-label={showPw ? "비밀번호 숨기기" : "비밀번호 보기"}
                      onClick={() => setShowPw((v) => !v)}
                      edge="end"
                    >
                      {showPw ? <VisibilityOutlinedIcon /> : <VisibilityOffOutlinedIcon />}
                    </IconButton>
                  </InputAdornment>
                ),
              }}
            />
          </InputWrap>
        </Field>

        {/* 비밀번호 확인 */}
        <Field>
          <Label htmlFor="signup-password2">비밀번호 확인</Label>
          <InputWrap>
            <InputField
              id="signup-password2"
              name="passwordConfirm"
              autoComplete="new-password"
              fullWidth
              placeholder="비밀번호를 다시 한번 입력해주세요."
              size="small"
              type={showPw2 ? "text" : "password"}
              value={formValues.passwordConfirm}
              onChange={handleChange("passwordConfirm")}
              error={!!errors.passwordConfirm}
              helperText={errors.passwordConfirm}
              InputProps={{
                endAdornment: (
                  <InputAdornment position="end">
                    <IconButton
                      aria-label={showPw2 ? "비밀번호 숨기기" : "비밀번호 보기"}
                      onClick={() => setShowPw2((v) => !v)}
                      edge="end"
                    >
                      {showPw2 ? <VisibilityOutlinedIcon /> : <VisibilityOffOutlinedIcon />}
                    </IconButton>
                  </InputAdornment>
                ),
              }}
            />
          </InputWrap>
        </Field>

        {/* 이름 */}
        <Field>
          <Label htmlFor="signup-name">이름</Label>
          <InputWrap>
            <InputField
              id="signup-name"
              name="name"
              autoComplete="name"
              fullWidth
              placeholder="이름을 입력해주세요."
              size="small"
              value={formValues.name}
              onChange={handleChange("name")}
              error={!!errors.name}
              helperText={errors.name}
            />
          </InputWrap>
        </Field>

        {/* 연락처 + 인증하기 */}
        {/* <Field>
          <Label htmlFor="signup-phone">연락처</Label>
          <InputWrap>
            <Row>
              <InputField
                id="signup-phone"
                name="phone"
                autoComplete="tel"
                fullWidth
                placeholder="휴대폰 번호를 인증해주세요."
                size="small"
                value={formValues.phone}
                onChange={handleChange("phone")}
                error={!!errors.phone}
                helperText={errors.phone}
              />
              <VerifyButton type="button" variant="contained" onClick={comingSoon}>
                인증하기
              </VerifyButton>
            </Row>
          </InputWrap>
        </Field>

        {/* 주소 
        <Field>
          <Label>주소</Label>
          <InputWrap>
            <Row>
              <InputField
                name="zipCode"
                fullWidth
                placeholder="우편번호"
                size="small"
                value={formValues.zipCode}
                onChange={handleChange("zipCode")}
                error={!!errors.zipCode}
                helperText={errors.zipCode}
              />
              <SearchAddressButton type="button" variant="outlined" onClick={comingSoon}>
                주소검색
              </SearchAddressButton>
            </Row>

            <InputField
              name="address1"
              fullWidth
              placeholder="기본주소"
              size="small"
              value={formValues.address1}
              onChange={handleChange("address1")}
              error={!!errors.address1}
              helperText={errors.address1}
            />

            <InputField
              name="address2"
              fullWidth
              placeholder="나머지 주소"
              size="small"
              value={formValues.address2}
              onChange={handleChange("address2")}
              error={!!errors.address2}
              helperText={errors.address2}
            />
          </InputWrap>
        </Field> */}

        {/* 약관동의 */}
        <AgreementFields
          values={formValues}
          errors={errors}
          onToggleAll={handleAgreeAllChange}
          onToggle={handleAgreeItemChange}
        />

        <SubmitButton
          type="submit"
          fullWidth
          variant="contained"
          disabled={signUpMutation.isPending}
        >
          {signUpMutation.isPending ? "가입 중..." : "가입하기"}
        </SubmitButton>
      </Form>
    </Wrap>
  );
}
