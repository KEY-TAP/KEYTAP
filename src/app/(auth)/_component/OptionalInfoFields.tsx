// 회원가입·약관 동의(구글 첫 로그인) 화면의 선택 정보 입력칸 (성별·출생연도)
"use client";

import OptionSelect from "@/common/components/OptionSelect";
import { GENDER_OPTIONS, getBirthYearOptions } from "@/lib/profileOptions";

import { Field, Label, InputWrap, InputField } from "./authFormStyles";

type OptionalInfoFieldsProps = {
  idPrefix: string;
  gender: string;
  birthYear: string;
  onChange: (name: "gender" | "birthYear", value: string) => void;
};

const BIRTH_YEAR_OPTIONS = getBirthYearOptions();

export default function OptionalInfoFields({ idPrefix, gender, birthYear, onChange }: OptionalInfoFieldsProps) {
  return (
    <>
      <Field>
        <Label htmlFor={`${idPrefix}-gender`}>성별 (선택)</Label>
        <InputWrap>
          <OptionSelect
            InputComponent={InputField}
            id={`${idPrefix}-gender`}
            name="gender"
            value={gender}
            options={GENDER_OPTIONS}
            onChange={(value) => onChange("gender", value)}
          />
        </InputWrap>
      </Field>

      <Field>
        <Label htmlFor={`${idPrefix}-birth-year`}>출생연도 (선택)</Label>
        <InputWrap>
          <OptionSelect
            InputComponent={InputField}
            id={`${idPrefix}-birth-year`}
            name="birthYear"
            value={birthYear}
            options={BIRTH_YEAR_OPTIONS}
            onChange={(value) => onChange("birthYear", value)}
          />
        </InputWrap>
      </Field>
    </>
  );
}
