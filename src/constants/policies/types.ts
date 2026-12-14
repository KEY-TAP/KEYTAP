// 개인정보 처리방침·이용약관·동의 본문 데이터 형식
// 페이지(/PrivacyPage, /TermsPage)와 가입·동의 화면의 '보기' 팝업이 같은 데이터를 씀

export type PolicyBlock =
  | { type: "paragraph"; text: string }
  | { type: "orderedList"; items: string[] }
  | { type: "bulletList"; items: string[] }
  | { type: "table"; headers: string[]; rows: string[][] };

export type PolicyArticle = {
  // 목차 이동용 앵커 (예: "article-1")
  id: string;
  title: string;
  blocks: PolicyBlock[];
};

export type PolicyDocument = {
  title: string;
  // 페이지 상단에 표시하는 시행일
  effectiveDate: string;
  intro?: string;
  articles: PolicyArticle[];
};

// 처리방침 변경 공지 (시행 전까지 처리방침 페이지에 표시)
export type PolicyRevisionNotice = {
  title: string;
  announcedDate: string;
  effectiveDate: string;
  summary: string;
  changes: { article: string; text: string }[];
};
