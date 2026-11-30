// 유저 프로필 정보를 업데이트하는 API

import { supabase } from "@/lib/supabaseClient";
import { toProfileOptionalColumns } from "@/lib/profileOptions";

export type UpdateMyProfileValues = {
  name: string;
  gender: string;
  birthYear: string;
  agreeTerms: boolean;
  agreePrivacy: boolean;
  agreeOptional: boolean;
  agreeMarketing: boolean;
};

export async function updateMyProfile(values: UpdateMyProfileValues) {
  const {
    data: { user },
    error: userError,
  } = await supabase.auth.getUser();

  if (userError || !user) {
    throw new Error("로그인 정보를 가져오지 못했습니다.");
  }

  const { error: profileError } = await supabase
    .from("user_profiles")
    .update({
      name: values.name,
      // 추가 정보 동의를 해제하면 성별·출생연도도 지움
      ...toProfileOptionalColumns(values),
    })
    .eq("user_id", user.id);

  if (profileError) {
    throw new Error(profileError.message);
  }

  // 광고성 정보 수신 동의 일시: 새로 동의하면 지금, 철회하면 비움, 그대로면 유지
  const { data: currentAgreement } = await supabase.from("user_agreements").select("marketing").eq("fk_user_id", user.id).maybeSingle();
  const wasMarketingAgreed = Boolean(currentAgreement?.marketing);

  const marketingAgreedAt =
    values.agreeMarketing && !wasMarketingAgreed
      ? { marketing_agreed_at: new Date().toISOString() }
      : !values.agreeMarketing
        ? { marketing_agreed_at: null }
        : {};

  const { error: agreementError } = await supabase
    .from("user_agreements")
    .update({
      terms_of_service: values.agreeTerms,
      privacy_policy: values.agreePrivacy,
      optional_info: values.agreeOptional,
      marketing: values.agreeMarketing,
      ...marketingAgreedAt,
    })
    .eq("fk_user_id", user.id);

  if (agreementError) {
    throw new Error(agreementError.message);
  }

  return {
    name: values.name,
    agreeTerms: values.agreeTerms,
    agreePrivacy: values.agreePrivacy,
    agreeMarketing: values.agreeMarketing,
  };
}
