// 이용약관 본문

import type { PolicyDocument } from "./types";
import { TERMS_EFFECTIVE_DATE } from "./effectiveDate";

export const TERMS_OF_SERVICE: PolicyDocument = {
  title: "이용약관",
  effectiveDate: TERMS_EFFECTIVE_DATE,
  articles: [
    {
      id: "article-1",
      title: "제1조 목적",
      blocks: [
        {
          type: "paragraph",
          text: '이 약관은 Keytap(이하 "서비스")이 제공하는 키보드 타건음 비교 서비스의 이용 조건과 절차, 서비스와 회원의 권리·의무를 정합니다.',
        },
      ],
    },
    {
      id: "article-2",
      title: "제2조 용어",
      blocks: [
        {
          type: "orderedList",
          items: [
            '"회원"은 이 약관에 동의하고 가입한 사람을 말합니다.',
            '"콘텐츠"는 서비스가 제공하는 타건음, 제품 사진, 제품 정보를 말합니다.',
          ],
        },
      ],
    },
    {
      id: "article-3",
      title: "제3조 약관의 게시와 변경",
      blocks: [
        {
          type: "orderedList",
          items: [
            "서비스는 이 약관을 사이트 하단에 게시합니다.",
            "약관을 바꾸면 시행 7일 전부터, 회원에게 불리한 변경은 30일 전부터 알립니다.",
            "바뀐 약관에 동의하지 않는 회원은 탈퇴할 수 있습니다.",
          ],
        },
      ],
    },
    {
      id: "article-4",
      title: "제4조 회원가입",
      blocks: [
        {
          type: "orderedList",
          items: [
            "만 14세 이상인 사람은 이메일 또는 구글 계정으로 가입할 수 있습니다.",
            "다른 사람의 정보를 쓰거나 사실과 다른 정보를 입력한 경우, 만 14세 미만임이 확인된 경우 서비스는 가입을 취소할 수 있습니다.",
          ],
        },
      ],
    },
    {
      id: "article-5",
      title: "제5조 서비스의 내용",
      blocks: [
        {
          type: "orderedList",
          items: [
            "서비스는 키보드 제품·스위치별 타건음 듣기, 찜하기, 찜한 제품 비교하기를 제공합니다.",
            "타건음은 녹음 환경과 이용자의 기기에 따라 실제 제품 소리와 다르게 들릴 수 있으며, 구매 결정을 돕는 참고 자료입니다.",
            '"구매하러 가기"로 연결되는 판매 페이지의 거래는 판매자와 회원 사이에서 이루어지며, 서비스는 그 거래의 당사자가 아닙니다.',
            "서비스는 운영상 필요하면 기능을 바꾸거나 멈출 수 있으며, 회원에게 영향이 큰 변경은 미리 알립니다.",
          ],
        },
      ],
    },
    {
      id: "article-6",
      title: "제6조 콘텐츠의 권리",
      blocks: [
        {
          type: "orderedList",
          items: [
            "콘텐츠의 권리는 서비스 또는 원저작자(출처에 표기된 채널·업체)에게 있습니다.",
            "회원은 콘텐츠를 개인적으로 듣고 보는 것 외에 복제·배포·내려받기·상업적 이용을 할 수 없습니다.",
          ],
        },
      ],
    },
    {
      id: "article-7",
      title: "제7조 회원의 의무",
      blocks: [
        { type: "paragraph", text: "회원은 다음 행위를 하여서는 안 됩니다." },
        {
          type: "orderedList",
          items: [
            "다른 사람의 계정을 쓰거나 자신의 계정을 다른 사람에게 넘기는 행위",
            "자동 프로그램 등으로 재생·클릭·찜 기록을 조작하는 행위",
            "서비스의 운영을 방해하거나 콘텐츠를 무단으로 수집하는 행위",
          ],
        },
      ],
    },
    {
      id: "article-8",
      title: "제8조 이용 제한",
      blocks: [
        {
          type: "paragraph",
          text: "회원이 제7조를 어기면 서비스는 경고, 일시 정지, 가입 취소의 순서로 이용을 제한할 수 있으며, 제한하기 전에 이유를 알립니다.",
        },
      ],
    },
    {
      id: "article-9",
      title: "제9조 탈퇴",
      blocks: [
        {
          type: "orderedList",
          items: [
            "회원은 마이페이지에서 언제든 탈퇴할 수 있습니다.",
            "탈퇴하면 회원 정보와 찜 목록은 삭제되어 다시 볼 수 없습니다. 재생·찜 기록은 회원과의 연결을 지운 통계로만 남고, 개인정보는 개인정보 처리방침에 따라 처리합니다.",
          ],
        },
      ],
    },
    {
      id: "article-10",
      title: "제10조 책임의 제한",
      blocks: [
        {
          type: "orderedList",
          items: [
            "서비스는 무료로 제공되며, 천재지변, 외부 서비스 장애 등 서비스의 고의나 과실이 없는 사유로 생긴 손해에는 책임을 지지 않습니다.",
            "연결된 판매 페이지의 상품·가격·거래에 대한 책임은 해당 판매자에게 있습니다.",
          ],
        },
      ],
    },
    {
      id: "article-11",
      title: "제11조 분쟁 해결",
      blocks: [
        {
          type: "paragraph",
          text: "이 약관은 대한민국 법을 따르며, 분쟁이 생기면 서로 협의해 해결하고, 협의가 되지 않으면 민사소송법에 따른 관할 법원에서 해결합니다.",
        },
      ],
    },
    {
      id: "article-12",
      title: "부칙",
      blocks: [{ type: "bulletList", items: ["문의: keytapteam@gmail.com", `시행일: ${TERMS_EFFECTIVE_DATE}`] }],
    },
  ],
};
