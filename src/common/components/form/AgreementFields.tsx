// 회원가입·약관 동의(구글 첫 로그인)·마이페이지가 같이 쓰는 약관 동의 체크박스 묶음
"use client";

import { useId, useState } from "react";

// mui
import { styled } from "@mui/material/styles";
import Checkbox from "@mui/material/Checkbox";
import FormControlLabel from "@mui/material/FormControlLabel";

import PolicyDialog from "./PolicyDialog";
import type { ConsentDetailName } from "@/constants/policies";

export type AgreementName = "agreeAge" | "agreeTerms" | "agreePrivacy" | "agreeOptional" | "agreeMarketing";

export type AgreementValues = Record<AgreementName, boolean>;

type AgreementFieldsProps<Name extends AgreementName> = {
  // 보여줄 항목 (없으면 전체)
  names?: readonly Name[];
  values: Record<Name, boolean>;
  errors?: Partial<Record<Name, string>>;
  // 본문 '보기' 버튼 표시 여부
  showDetail?: boolean;
  onToggleAll: (checked: boolean) => void;
  onToggle: (name: Name, checked: boolean) => void;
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

export default function AgreementFields<Name extends AgreementName = AgreementName>({
  names = AGREEMENT_NAMES as Name[],
  values,
  errors,
  showDetail = true,
  onToggleAll,
  onToggle,
}: AgreementFieldsProps<Name>) {
  const titleId = useId();
  const items = AGREEMENT_ITEMS.filter((item) => names.includes(item.name as Name)) as {
    name: Name;
    label: string;
    detail?: ConsentDetailName;
  }[];
  const agreeAll = names.every((name) => values[name]);
  // '보기' 팝업으로 열린 동의 항목 (체크 상태와는 별개)
  const [openedDetail, setOpenedDetail] = useState<ConsentDetailName | null>(null);

  return (
    <AgreeArea role="group" aria-labelledby={titleId}>
      <AgreeTitle id={titleId}>약관동의</AgreeTitle>

      <AgreeBox>
        <AllRow>
          <AgreeControl
            control={<AgreeCheck name="agreeAll" checked={agreeAll} onChange={onToggleAll} />}
            label="전체 동의 (선택 항목 포함)"
          />
        </AllRow>

        {items.map(({ name, label, detail }) => (
          <div key={name}>
            <AgreeRow>
              <AgreeControl
                control={<AgreeCheck name={name} checked={values[name]} onChange={(checked) => onToggle(name, checked)} />}
                label={label}
              />
              {showDetail && detail && (
                <ViewButton type="button" aria-label={`${label} 내용 보기`} onClick={() => setOpenedDetail(detail)}>
                  보기
                </ViewButton>
              )}
            </AgreeRow>
            {errors?.[name] && <AgreeErrorText role="alert">{errors[name]}</AgreeErrorText>}
          </div>
        ))}
      </AgreeBox>

      {showDetail && <PolicyDialog name={openedDetail} onClose={() => setOpenedDetail(null)} />}
    </AgreeArea>
  );
}

// 동그란 체크박스 (FormControlLabel이 넘겨주는 값은 쓰지 않음)
function AgreeCheck({
  name,
  checked,
  onChange,
}: {
  name: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
}) {
  return (
    <CircleCheckbox
      name={name}
      checked={checked}
      onChange={(e) => onChange(e.target.checked)}
      disableRipple
      icon={<Circle />}
      checkedIcon={
        <Circle active={1}>
          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="4" aria-hidden="true">
            <path d="M5 12l5 5 9-10" />
          </svg>
        </Circle>
      }
    />
  );
}

const AgreeArea = styled("div")(() => ({
  display: "flex",
  flexDirection: "column",
  gap: "8px",
}));

const AgreeTitle = styled("span")(({ theme }) => ({
  fontSize: "15px",
  fontWeight: 600,
  lineHeight: 1.5,
  color: theme.palette.text.primary,
}));

const AgreeBox = styled("div")(({ theme }) => ({
  padding: "8px 16px 12px",
  borderRadius: "12px",
  background: theme.palette.background.subtle,
}));

const AllRow = styled("div")(({ theme }) => ({
  minHeight: "52px",
  marginBottom: "4px",
  display: "flex",
  alignItems: "center",
  borderBottom: `1px solid ${theme.palette.divider}`,

  "& .MuiFormControlLabel-label": {
    fontSize: "16px",
    fontWeight: 600,
  },
}));

// 약관 동의 한 줄 (체크박스 + 오른쪽 '보기')
const AgreeRow = styled("div")(() => ({
  minHeight: "44px",
  display: "flex",
  alignItems: "center",
  gap: "8px",
}));

const AgreeControl = styled(FormControlLabel)(({ theme }) => ({
  flex: 1,
  minWidth: 0,
  minHeight: "44px",
  margin: 0,
  gap: "10px",

  "& .MuiFormControlLabel-label": {
    fontSize: "15px",
    lineHeight: 1.4,
    letterSpacing: "-0.02em",
    color: theme.palette.text.primary,
  },
}));

const CircleCheckbox = styled(Checkbox)(({ theme }) => ({
  padding: 0,

  "&.Mui-focusVisible > span": {
    outline: `3px solid ${theme.palette.primary.main}`,
    outlineOffset: "2px",
  },
}));

const Circle = styled("span", {
  shouldForwardProp: (prop) => prop !== "active",
})<{ active?: number }>(({ theme, active }) => ({
  flexShrink: 0,
  width: "22px",
  height: "22px",
  borderRadius: "50%",
  boxSizing: "border-box",
  display: "grid",
  placeItems: "center",
  border: active ? "none" : `1px solid ${theme.palette.input.border}`,
  background: active ? theme.palette.primary.main : theme.palette.common.white,
  color: theme.palette.common.white,
}));

// 약관 본문 '보기' (누르면 팝업, 체크 상태는 바뀌지 않음)
const ViewButton = styled("button")(({ theme }) => ({
  flexShrink: 0,
  height: "44px",
  padding: "0 4px",
  border: "none",
  background: "transparent",
  color: theme.palette.text.secondary,
  fontFamily: "inherit",
  fontSize: "14px",
  fontWeight: 500,
  textDecoration: "underline",
  textUnderlineOffset: "3px",
  whiteSpace: "nowrap",
  cursor: "pointer",
  transition: "color .2s ease",

  "&:hover": { color: theme.palette.primary.main },
}));

const AgreeErrorText = styled("p")(({ theme }) => ({
  margin: 0,
  padding: "0 0 6px 32px",
  fontSize: "14px",
  lineHeight: 1.5,
  color: theme.palette.error.main,
}));
