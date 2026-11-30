// 유저 프로필 정보를 가져오는 API

import { supabase } from "@/lib/supabaseClient";

export type MyProfile = {
  email: string;
  name: string;
  gender: string;
  birthYear: string;
  agreeTerms: boolean;
  agreePrivacy: boolean;
  agreeOptional: boolean;
  agreeMarketing: boolean;
  hasPassword: boolean;
};

export async function getMyProfile(): Promise<MyProfile> {
  const {
    data: { user },
    error: userError,
  } = await supabase.auth.getUser();

  if (userError || !user) {
    throw new Error("로그인 정보를 가져오지 못했습니다.");
  }

  const { data: profileData, error: profileError } = await supabase.from("user_profiles").select("name, gender, birth_year").eq("user_id", user.id).maybeSingle();

  if (profileError) {
    throw new Error(profileError.message);
  }

  const { data: agreementData, error: agreementError } = await supabase.from("user_agreements").select("terms_of_service, privacy_policy, optional_info, marketing").eq("fk_user_id", user.id).maybeSingle();

  if (agreementError) {
    throw new Error(agreementError.message);
  }

  return {
    email: user.email ?? "",
    name: profileData?.name ?? user.user_metadata?.name ?? user.user_metadata?.full_name ?? "",
    gender: profileData?.gender ?? "",
    birthYear: profileData?.birth_year ? String(profileData.birth_year) : "",
    agreeTerms: agreementData?.terms_of_service ?? false,
    agreePrivacy: agreementData?.privacy_policy ?? false,
    agreeOptional: agreementData?.optional_info ?? false,
    agreeMarketing: agreementData?.marketing ?? false,
    // 이메일 가입자는 비밀번호가 있고, Google 가입자는 없음 (identities 정보가 없으면 기존 동작 유지)
    hasPassword: user.identities ? user.identities.some((identity) => identity.provider === "email") : true,
  };
}
