// 회원가입·약관 동의(구글 첫 로그인) 화면이 같이 쓰는 약관 동의 체크박스 묶음
"use client";

import { Fragment, useState } from "react";
import Checkbox from "@mui/material/Checkbox";

import {
  AgreeArea,
  AgreeLabel,
  AgreeCheckbox,
  StyledFormControlLabel,
  CircleIcon,
  CircleCheckedIcon,
  AgreeErrorText,
  AgreeRow,
  AgreeViewButton,
} from "./authFormStyles";
import PolicyDialog from "./PolicyDialog";
import type { ConsentDetailName } from "@/constants/policies";

export type AgreementName = "agreeAge" | "agreeTerms" | "agreePrivacy" | "agreeOptional" | "agreeMarketing";

export type AgreementValues = Record<AgreementName, boolean>;

type AgreementFieldsProps = {
  values: AgreementValues;
  errors: Partial<Record<AgreementName, string>>;
  onToggleAll: (checked: boolean) => void;
  onToggle: (name: AgreementName, checked: boolean) => void;
};

// 화면에 보이는 순서대로 (필수 → 선택)
// detail: '보기' 팝업으로 본문을 보여줄 항목 (만 14세 확인은 본문 없음)
const AGREEMENT_ITEMS: { name: AgreementName; label: string; detail?: ConsentDetailName }[] = [
  { name: "agreeAge", label: "[필수] 만 14세 이상입니다" },
  { name: "agreeTerms", label: "[필수] 이용약관 동의", detail: "agreeTerms" },
  { name: "agreePrivacy", label: "[필수] 개인정보 수집·이용 동의", detail: "agreePrivacy" },
  { name: "agreeOptional", label: "[선택] 추가 정보(성별·출생연도) 수집·이용 동의", detail: "agreeOptional" },
  { name: "agreeMarketing", label: "[선택] 광고성 정보 수신 동의 (이메일)", detail: "agreeMarketing" },
];

export const AGREEMENT_NAMES = AGREEMENT_ITEMS.map((item) => item.name);

export default function AgreementFields({ values, errors, onToggleAll, onToggle }: AgreementFieldsProps) {
  const agreeAll = AGREEMENT_NAMES.every((name) => values[name]);
  // '보기' 팝업으로 열린 동의 항목 (체크 상태와는 별개)
  const [openedDetail, setOpenedDetail] = useState<ConsentDetailName | null>(null);

  return (
    <AgreeArea>
      <AgreeLabel as="div">약관동의</AgreeLabel>

      <AgreeCheckbox>
        <StyledFormControlLabel
          isAll
          checked={agreeAll}
          control={
            <Checkbox
              icon={<CircleIcon />}
              checkedIcon={<CircleCheckedIcon />}
              name="agreeAll"
              checked={agreeAll}
              onChange={(e) => onToggleAll(e.target.checked)}
            />
          }
          label="전체 동의 (선택 항목 포함)"
        />

        {AGREEMENT_ITEMS.map(({ name, label, detail }) => (
          <Fragment key={name}>
            <AgreeRow>
              <StyledFormControlLabel
                checked={values[name]}
                control={
                  <Checkbox
                    icon={<CircleIcon />}
                    checkedIcon={<CircleCheckedIcon />}
                    name={name}
                    checked={values[name]}
                    onChange={(e) => onToggle(name, e.target.checked)}
                  />
                }
                label={label}
              />
              {detail && (
                <AgreeViewButton type="button" onClick={() => setOpenedDetail(detail)}>
                  보기
                </AgreeViewButton>
              )}
            </AgreeRow>
            {errors[name] && <AgreeErrorText>{errors[name]}</AgreeErrorText>}
          </Fragment>
        ))}
      </AgreeCheckbox>

      <PolicyDialog name={openedDetail} onClose={() => setOpenedDetail(null)} />
    </AgreeArea>
  );
}
