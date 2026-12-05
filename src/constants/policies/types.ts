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
  intro?: string;
  articles: PolicyArticle[];
};
