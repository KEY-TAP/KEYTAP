// 구글 등 소셜 계정으로 처음 로그인한 회원의 가입 마무리
// 약관 동의를 받은 뒤 이메일 가입과 같은 테이블(users, user_profiles, user_agreements)에 회원 정보를 만듦
// 중간에 실패했다가 다시 시도해도 이미 만든 행은 건너뜀

import { supabase } from "@/lib/supabaseClient";
import type { ConsentFormValues } from "@/schemas/auth/signUpSchema";
import { toProfileOptionalColumns } from "@/lib/profileOptions";

export async function completeSocialSignUp(values: ConsentFormValues) {
  const { name, agreeAge, agreeTerms, agreePrivacy, agreeOptional, agreeMarketing } = values;

  const {
    data: { user },
    error: userError,
  } = await supabase.auth.getUser();

  if (userError || !user) {
    throw new Error("로그인 정보를 확인할 수 없습니다. 다시 로그인해주세요.");
  }

  const userId = user.id;
  const provider = typeof user.app_metadata?.provider === "string" ? user.app_metadata.provider : "google";

  const { data: userRow, error: userRowError } = await supabase.from("users").select("user_id").eq("user_id", userId).maybeSingle();
  if (userRowError) throw new Error(`users 조회 실패: ${userRowError.message}`);

  if (!userRow) {
    const { error } = await supabase.from("users").insert({ user_id: userId, signup_provider: provider });
    if (error) throw new Error(`users 저장 실패: ${error.message}`);
  }

  const { data: profileRow, error: profileRowError } = await supabase.from("user_profiles").select("user_id").eq("user_id", userId).maybeSingle();
  if (profileRowError) throw new Error(`user_profiles 조회 실패: ${profileRowError.message}`);

  if (!profileRow) {
    const { error } = await supabase.from("user_profiles").insert({ user_id: userId, name: name.trim(), ...toProfileOptionalColumns(values) });
    if (error) throw new Error(`user_profiles 저장 실패: ${error.message}`);
  }

  const { data: agreementRow, error: agreementRowError } = await supabase.from("user_agreements").select("id").eq("fk_user_id", userId).maybeSingle();
  if (agreementRowError) throw new Error(`user_agreements 조회 실패: ${agreementRowError.message}`);

  if (!agreementRow) {
    const { error } = await supabase.from("user_agreements").insert({
      fk_user_id: userId,
      age_over_14: agreeAge,
      terms_of_service: agreeTerms,
      privacy_policy: agreePrivacy,
      optional_info: agreeOptional,
      marketing: agreeMarketing,
      // 광고성 정보 수신 동의 일시 (2년마다 재확인 기준)
      marketing_agreed_at: agreeMarketing ? new Date().toISOString() : null,
    });
    if (error) throw new Error(`user_agreements 저장 실패: ${error.message}`);
  }
}
