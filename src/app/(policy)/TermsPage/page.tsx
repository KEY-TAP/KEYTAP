// 이용약관 페이지

import { Metadata } from "next";
import PolicyPageLayout from "@/common/components/policy/PolicyPageLayout";
import { TERMS_OF_SERVICE } from "@/constants/policies";

export const metadata: Metadata = {
  title: "이용약관 - Keytap",
  description: "Keytap 이용약관",
};

export default function TermsPage() {
  return <PolicyPageLayout kind="terms" policy={TERMS_OF_SERVICE} />;
}
