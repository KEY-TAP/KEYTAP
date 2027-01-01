"use client";

import { useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";

import { supabase } from "@/lib/supabaseClient";

// schema / hook
import { loginSchema, type LoginFormValues } from "@/schemas/auth/loginSchema";
import { useSignInMutation } from "@/hooks/auth/useSignInMutation";
import { showAlert } from "@/store/useDialogStore";

// mui
import { styled } from "@mui/material/styles";
import Box from "@mui/material/Box";
import InputAdornment from "@mui/material/InputAdornment";
import IconButton from "@mui/material/IconButton";

// mui-icons
import VisibilityOffOutlinedIcon from "@mui/icons-material/VisibilityOffOutlined";
import VisibilityOutlinedIcon from "@mui/icons-material/VisibilityOutlined";
import GoogleIcon from "@/common/icons/googleIcon";

// 공통 폼 스타일
import {
  Wrap,
  Title,
  Form,
  Field,
  Label,
  InputField,
  SubmitButton,
  OutlineButton,
  TextLinkButton,
} from "@/common/components/form/formStyles";

type FieldErrors = Partial<Record<keyof LoginFormValues, string>>;

const initialFormValues: LoginFormValues = {
  email: "",
  password: "",
};

export default function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const redirectTo = searchParams.get("redirect");

  const [showPw, setShowPw] = useState(false);
  const [formValues, setFormValues] =
    useState<LoginFormValues>(initialFormValues);
  const [errors, setErrors] = useState<FieldErrors>({});

  const signInMutation = useSignInMutation();

  const comingSoon = () => showAlert("준비중입니다.");

  const handleGoogleLogin = async () => {
    const { error } = await supabase.auth.signInWithOAuth({
      provider: "google",
      options: {
        redirectTo: `${window.location.origin}/callback`,
      },
    });

    if (error) {
      await showAlert("구글 로그인 중 오류가 발생했습니다.");
    }
  };

  const handleChange =
    (name: keyof LoginFormValues) =>
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const nextValues = {
        ...formValues,
        [name]: e.target.value,
      };

      setFormValues(nextValues);
      validateField(name, nextValues);
    };

  const validateField = (
    name: keyof LoginFormValues,
    nextValues: LoginFormValues,
  ) => {
    const result = loginSchema.safeParse(nextValues);

    if (result.success) {
      setErrors((prev) => ({
        ...prev,
        [name]: "",
      }));
      return;
    }

    const nextErrors: FieldErrors = {};

    result.error.issues.forEach((issue) => {
      const fieldName = issue.path[0] as keyof LoginFormValues | undefined;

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
    const result = loginSchema.safeParse(formValues);

    if (result.success) {
      setErrors({});
      return true;
    }

    const nextErrors: FieldErrors = {};

    result.error.issues.forEach((issue) => {
      const fieldName = issue.path[0] as keyof LoginFormValues | undefined;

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
      await signInMutation.mutateAsync(formValues);

      await showAlert("로그인되었습니다.");
      // 내부 경로만 허용 (//example.com, /\example.com 같은 외부 주소로 보내는 값은 제외)
      const isSafeRedirect =
        !!redirectTo &&
        redirectTo.startsWith("/") &&
        !redirectTo.startsWith("//") &&
        !redirectTo.startsWith("/\\");

      // 페이지를 새로 불러오며 이동 (로그인 쿠키가 반영된 상태로 서버가 다시 그림, 개발 모드 이동 멈춤 방지)
      window.location.replace(isSafeRedirect ? redirectTo : "/MainPage");
    } catch (error) {
      const message =
        error instanceof Error
          ? error.message
          : "로그인 중 오류가 발생했습니다.";

      await showAlert(message);
    }
  };

  return (
    <Wrap aria-label="로그인 폼">
      <Title>로그인</Title>

      {/* method="post": 페이지 준비 전에 제출돼도 입력값이 주소창(GET)에 붙지 않도록 */}
      <Form method="post" onSubmit={onSubmit}>
        {/* 이메일 */}
        <Field>
          <Label htmlFor="login-email">아이디</Label>
          <InputField
            id="login-email"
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
        </Field>

        {/* 비밀번호 */}
        <Field>
          <Label htmlFor="login-password">비밀번호</Label>
          <InputField
            id="login-password"
            name="password"
            autoComplete="current-password"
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
                    {showPw ? (
                      <VisibilityOutlinedIcon />
                    ) : (
                      <VisibilityOffOutlinedIcon />
                    )}
                  </IconButton>
                </InputAdornment>
              ),
            }}
          />
        </Field>

        <ForgotPassword type="button" onClick={comingSoon}>
          비밀번호를 잊으셨나요?
        </ForgotPassword>

        <ButtonStack>
          <SubmitButton type="submit" variant="contained" disabled={signInMutation.isPending}>
            {signInMutation.isPending ? "로그인 중..." : "로그인"}
          </SubmitButton>

          <OutlineButton type="button" variant="outlined" onClick={() => router.push("/SignUpPage")}>
            회원가입
          </OutlineButton>

          <GoogleButton type="button" variant="outlined" onClick={handleGoogleLogin}>
            <GoogleIcon />
            <span>
              <strong>Google</strong> 계정으로 로그인
            </span>
          </GoogleButton>
        </ButtonStack>
      </Form>
    </Wrap>
  );
}

// 스타일드 컴포넌트
const ForgotPassword = styled(TextLinkButton)(() => ({
  alignSelf: "flex-end",
  marginTop: "-12px",
  padding: 0,
  fontSize: "14px",
}));

const ButtonStack = styled(Box)(() => ({
  display: "flex",
  flexDirection: "column",
  gap: "10px",
}));

const GoogleButton = styled(OutlineButton)(({ theme }) => ({
  gap: "8px",
  borderColor: theme.palette.grey[300],
  fontWeight: 400,

  "& strong": { fontWeight: 700 },
}));
