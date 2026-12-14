// 개인정보 처리방침 페이지
// 개정판 시행 전에는 현재판 + 변경 안내, 시행 후에는 개정판을 보여줌
// (요청 시각으로 판단해야 하므로 빌드 때 고정하지 않고 요청마다 그림)

import { Metadata } from "next";
import { connection } from "next/server";
import PolicyPageLayout from "@/common/components/policy/PolicyPageLayout";
import {
  PRIVACY_POLICY,
  PRIVACY_POLICY_REVISED,
  PRIVACY_POLICY_REVISION_NOTICE,
  isPrivacyPolicyRevisionPending,
} from "@/constants/policies";

export const metadata: Metadata = {
  title: "개인정보 처리방침 - Keytap",
  description: "Keytap 개인정보 처리방침",
};

export default async function PrivacyPage() {
  await connection();

  if (isPrivacyPolicyRevisionPending()) {
    return <PolicyPageLayout kind="privacy" policy={PRIVACY_POLICY} notice={PRIVACY_POLICY_REVISION_NOTICE} />;
  }

  return <PolicyPageLayout kind="privacy" policy={PRIVACY_POLICY_REVISED} />;
}
