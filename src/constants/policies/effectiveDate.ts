// 처리방침·이용약관 공고일·시행일
// 처리방침·약관을 바꿀 때는 시행 7일 전(이용자 권리에 중요한 변경은 30일 전)부터 서비스 화면으로 알린 뒤 시행할 것

// 이용약관 시행일 (페이지 상단, 약관 부칙)
export const TERMS_EFFECTIVE_DATE = "2026년 12월 5일";

// 개인정보 처리방침 — 현재 시행 중인 판 (2026-12-05판)
export const PRIVACY_POLICY_EFFECTIVE_DATE = "2026년 12월 5일";

// 개인정보 처리방침 — 개정판 (구매 링크 반복 클릭 확인, #138)
// 공고일 = main 배포일. 배포가 미뤄지면 공고일·시행일·시행 시각을 함께 바꿀 것 (시행일 = 공고일 + 30일)
export const PRIVACY_POLICY_REVISION_ANNOUNCED_DATE = "2026년 12월 14일";
export const PRIVACY_POLICY_REVISION_EFFECTIVE_DATE = "2027년 1월 13일";
// 시행 시각 (한국 시간 0시). 이 시각부터 개정판 본문을 보여주고 변경 공지를 숨김
export const PRIVACY_POLICY_REVISION_EFFECTIVE_AT = "2027-01-13T00:00:00+09:00";

// 개정판 시행 전인지 (현재 시각 기준)
export function isPrivacyPolicyRevisionPending(now: number = Date.now()) {
  return now < Date.parse(PRIVACY_POLICY_REVISION_EFFECTIVE_AT);
}
