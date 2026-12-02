// 유저 이메일과 비밀번호를 사용하여 회원가입하는 API

import { supabase } from "@/lib/supabaseClient";
import type { SignUpFormValues } from "@/schemas/auth/signUpSchema";
import { toProfileOptionalColumns } from "@/lib/profileOptions";
import { saveLoginLog } from "@/lib/api/auth/saveLoginLog";

type SignUpWithEmailResult = {
  userId: string;
  email: string;
  hasSession: boolean;
};

export async function signUpWithEmail(values: SignUpFormValues): Promise<SignUpWithEmailResult> {
  const { email, password, name, agreeAge, agreeTerms, agreePrivacy, agreeOptional, agreeMarketing } = values;

  const { data: authData, error: authError } = await supabase.auth.signUp({
    email,
    password,
    options: {
      data: {
        name,
        agree_terms: agreeTerms,
        agree_privacy: agreePrivacy,
        agree_marketing: agreeMarketing,
        signup_provider: "email",
      },
    },
  });

  if (authError) {
    const message = authError.message.toLowerCase();

    if (message.includes("already registered") || message.includes("already been registered") || message.includes("user already registered")) {
      throw new Error("이미 가입된 이메일 입니다.");
    }

    throw new Error(authError.message);
  }

  const user = authData.user;

  if (!user?.id || !user.email) {
    throw new Error("회원가입 사용자 정보를 가져오지 못했습니다.");
  }

  const userId = user.id;

  const { error: usersError } = await supabase.from("users").insert({
    user_id: userId,
    signup_provider: "email",
  });

  if (usersError) {
    throw new Error(`users 저장 실패: ${usersError.message}`);
  }

  const { error: profileError } = await supabase.from("user_profiles").insert({
    user_id: userId,
    name,
    ...toProfileOptionalColumns(values),
  });

  if (profileError) {
    throw new Error(`user_profiles 저장 실패: ${profileError.message}`);
  }

  const { error: agreementsError } = await supabase.from("user_agreements").insert({
    fk_user_id: userId,
    age_over_14: agreeAge,
    terms_of_service: agreeTerms,
    privacy_policy: agreePrivacy,
    optional_info: agreeOptional,
    marketing: agreeMarketing,
    // 광고성 정보 수신 동의 일시 (2년마다 재확인 기준)
    marketing_agreed_at: agreeMarketing ? new Date().toISOString() : null,
  });

  if (agreementsError) {
    throw new Error(`user_agreements 저장 실패: ${agreementsError.message}`);
  }

  // 가입과 동시에 로그인된 경우 로그인 기록 저장 (3개월 보관)
  if (authData.session) {
    await saveLoginLog();
  }

  return {
    userId: user.id,
    email: user.email,
    hasSession: !!authData.session,
  };
}
