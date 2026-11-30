// 약관 동의 페이지 (구글 등 소셜 계정으로 처음 로그인한 회원)

import { Metadata } from "next";
import ConsentForm from "./_component/ConsentForm";

export const metadata: Metadata = {
  title: "약관 동의 - Keytap",
  description: "Keytap 이용을 위한 약관 동의",
  robots: "noindex, nofollow",
};

export default function Consent() {
  return <ConsentForm />;
}
