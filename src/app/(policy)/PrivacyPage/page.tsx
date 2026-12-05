// 개인정보 처리방침 페이지

import { Metadata } from "next";
import PolicyPageLayout from "@/common/components/policy/PolicyPageLayout";
import { PRIVACY_POLICY } from "@/constants/policies";

export const metadata: Metadata = {
  title: "개인정보 처리방침 - Keytap",
  description: "Keytap 개인정보 처리방침",
};

export default function PrivacyPage() {
  return <PolicyPageLayout kind="privacy" policy={PRIVACY_POLICY} />;
}
