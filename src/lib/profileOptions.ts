// 회원 선택 정보(성별·출생연도) 선택지
// 회원가입·약관 동의(구글 첫 로그인)·마이페이지가 같이 사용

export const GENDER_OPTIONS = [
  { value: "male", label: "남성" },
  { value: "female", label: "여성" },
] as const;

export type Gender = (typeof GENDER_OPTIONS)[number]["value"];

// 만 14세 미만은 가입할 수 없어서, 올해 기준 만 14세가 되는 해까지만 보여줌
export const MIN_BIRTH_YEAR = 1930;
const MIN_AGE = 14;

export const getBirthYearOptions = (now = new Date()) => {
  const maxYear = now.getFullYear() - MIN_AGE;

  return Array.from({ length: maxYear - MIN_BIRTH_YEAR + 1 }, (_, index) => {
    const year = String(maxYear - index);
    return { value: year, label: `${year}년` };
  });
};

// DB 저장값으로 변환 (선택 정보 동의가 없거나 비어 있으면 저장하지 않음)
export const toProfileOptionalColumns = (values: { gender: string; birthYear: string; agreeOptional: boolean }) => ({
  gender: values.agreeOptional && values.gender ? values.gender : null,
  birth_year: values.agreeOptional && values.birthYear ? Number(values.birthYear) : null,
});
