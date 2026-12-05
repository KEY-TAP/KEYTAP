// 회원가입·구글 약관 동의 화면 '보기' 팝업 본문
// 이용약관 동의는 이용약관 전문을, 나머지는 동의 항목별 본문을 보여줌

import type { PolicyBlock } from "./types";

export type ConsentDetailName = "agreeTerms" | "agreePrivacy" | "agreeOptional" | "agreeMarketing";

export type ConsentDetail = {
  title: string;
  // 전체 문서 링크 (새 탭). 별도 문서가 없는 동의는 없음
  fullDocument?: { href: string; label: string };
  // 이용약관 동의는 TERMS_OF_SERVICE 전문을 보여주므로 blocks 없음
  blocks?: PolicyBlock[];
};

export const CONSENT_DETAILS: Record<ConsentDetailName, ConsentDetail> = {
  agreeTerms: {
    title: "[필수] 이용약관 동의",
    fullDocument: { href: "/TermsPage", label: "이용약관 전체 보기" },
  },
  agreePrivacy: {
    title: "[필수] 개인정보 수집·이용 동의",
    fullDocument: { href: "/PrivacyPage", label: "개인정보 처리방침 전체 보기" },
    blocks: [
      {
        type: "table",
        headers: ["수집 항목", "수집·이용 목적", "보유 기간"],
        rows: [
          [
            "이메일, 비밀번호, 이름 (구글 가입은 구글 계정 이메일, 이름)",
            "회원 식별, 로그인, 찜하기·비교하기 등 회원 기능 제공, 부정 이용 방지",
            "회원 탈퇴 시까지. 단, 이메일은 부정 이용 방지를 위해 탈퇴 후 30일간 분리 보관 후 파기",
          ],
        ],
      },
      {
        type: "paragraph",
        text: "동의를 거부할 권리가 있으나, 필수 항목에 동의하지 않으면 회원가입을 할 수 없습니다. 회원가입 없이도 타건음 듣기는 이용할 수 있습니다.",
      },
    ],
  },
  agreeOptional: {
    title: "[선택] 추가 정보(성별·출생연도) 수집·이용 동의",
    blocks: [
      {
        type: "table",
        headers: ["수집 항목", "수집·이용 목적", "보유 기간"],
        rows: [["성별, 출생연도", "성별·연령대별 이용 통계 작성, 서비스 개선", "동의 철회 또는 회원 탈퇴 시까지"]],
      },
      {
        type: "paragraph",
        text: "동의하지 않아도 회원가입과 서비스 이용에 제한이 없습니다. 마이페이지에서 언제든 입력을 지우거나 동의를 철회할 수 있습니다.",
      },
    ],
  },
  agreeMarketing: {
    title: "[선택] 광고성 정보 수신 동의 (이메일)",
    blocks: [
      { type: "paragraph", text: "Keytap의 새 키보드 소식, 이벤트 등 광고성 정보를 가입한 이메일로 받습니다." },
      {
        type: "bulletList",
        items: [
          "동의하지 않아도 회원가입과 서비스 이용에 제한이 없습니다.",
          "마이페이지 또는 메일의 수신 거부 안내로 언제든 무료로 철회할 수 있습니다.",
          "오후 9시부터 다음 날 오전 8시까지는 보내지 않습니다.",
          "동의한 날로부터 2년마다 수신 동의 여부를 다시 확인합니다.",
        ],
      },
    ],
  },
};
