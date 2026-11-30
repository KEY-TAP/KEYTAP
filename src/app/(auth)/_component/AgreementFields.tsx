// 회원가입·약관 동의(구글 첫 로그인) 화면이 같이 쓰는 약관 동의 체크박스 묶음
"use client";

import { Fragment } from "react";
import Checkbox from "@mui/material/Checkbox";

import {
  AgreeArea,
  AgreeLabel,
  AgreeCheckbox,
  StyledFormControlLabel,
  CircleIcon,
  CircleCheckedIcon,
  AgreeErrorText,
} from "./authFormStyles";

export type AgreementName = "agreeAge" | "agreeTerms" | "agreePrivacy" | "agreeOptional" | "agreeMarketing";

export type AgreementValues = Record<AgreementName, boolean>;

type AgreementFieldsProps = {
  values: AgreementValues;
  errors: Partial<Record<AgreementName, string>>;
  onToggleAll: (checked: boolean) => void;
  onToggle: (name: AgreementName, checked: boolean) => void;
};

// 화면에 보이는 순서대로 (필수 → 선택)
const AGREEMENT_ITEMS: { name: AgreementName; label: string }[] = [
  { name: "agreeAge", label: "[필수] 만 14세 이상입니다" },
  { name: "agreeTerms", label: "[필수] 이용약관 동의" },
  { name: "agreePrivacy", label: "[필수] 개인정보 수집·이용 동의" },
  { name: "agreeOptional", label: "[선택] 추가 정보(성별·출생연도) 수집·이용 동의" },
  { name: "agreeMarketing", label: "[선택] 광고성 정보 수신 동의 (이메일)" },
];

export const AGREEMENT_NAMES = AGREEMENT_ITEMS.map((item) => item.name);

export default function AgreementFields({ values, errors, onToggleAll, onToggle }: AgreementFieldsProps) {
  const agreeAll = AGREEMENT_NAMES.every((name) => values[name]);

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

        {AGREEMENT_ITEMS.map(({ name, label }) => (
          <Fragment key={name}>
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
            {errors[name] && <AgreeErrorText>{errors[name]}</AgreeErrorText>}
          </Fragment>
        ))}
      </AgreeCheckbox>
    </AgreeArea>
  );
}
