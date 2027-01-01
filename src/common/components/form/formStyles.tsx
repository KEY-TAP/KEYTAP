// 로그인·회원가입·약관 동의·마이페이지가 같이 쓰는 폼 스타일
// (라벨 → 입력칸 → 버튼을 같은 폭 440px 한 줄로 쌓음)

import { styled } from "@mui/material/styles";
import Box from "@mui/material/Box";
import TextField from "@mui/material/TextField";
import Button from "@mui/material/Button";

export const Wrap = styled("section")(() => ({
  width: "100%",
  maxWidth: "440px",
  margin: "0 auto",
}));

export const Title = styled("h1")(({ theme }) => ({
  margin: 0,
  fontSize: "clamp(30px, 2.5vw, 36px)",
  fontWeight: 700,
  lineHeight: 1.3,
  letterSpacing: "-0.02em",
  color: theme.palette.primary.main,
}));

// 제목 아래 안내 문구
export const Description = styled("p")(({ theme }) => ({
  margin: "10px 0 0",
  fontSize: "16px",
  lineHeight: 1.6,
  color: theme.palette.text.secondary,
}));

export const Form = styled("form")(() => ({
  marginTop: "32px",
  display: "flex",
  flexDirection: "column",
  gap: "20px",
}));

export const Field = styled(Box)(() => ({
  minWidth: 0,
  display: "flex",
  flexDirection: "column",
  gap: "8px",
}));

export const Label = styled("label", {
  shouldForwardProp: (prop) => prop !== "requiredMark",
})<{ requiredMark?: boolean }>(({ theme, requiredMark }) => ({
  fontSize: "15px",
  fontWeight: 600,
  lineHeight: 1.5,
  color: theme.palette.text.primary,

  ...(requiredMark && {
    "&::after": {
      // 두 번째 값: 지원하는 브라우저에서는 화면 낭독기가 *를 읽지 않음
      content: ['" *"', '" *" / ""'],
      color: theme.palette.error.main,
    },
  }),
}));

export const InputField = styled(TextField)(({ theme }) => ({
  "& .MuiOutlinedInput-input": {
    height: "52px",
    padding: "0 16px",
    boxSizing: "border-box",
    fontSize: "16px",
    letterSpacing: "normal",

    // MUI가 안내 문구를 흐리게(opacity) 만드는 것을 막음
    "&::placeholder": {
      color: theme.palette.input.placeholder,
      opacity: 1,
    },
  },

  // 선택 목록(성별·출생연도)도 입력칸과 같은 높이 (MUI 기본값이 height: auto라 더 구체적으로 지정)
  "& .MuiSelect-select.MuiOutlinedInput-input": {
    height: "52px",
  },

  // 입력칸 오른쪽 버튼(비밀번호 보기)
  "& .MuiInputAdornment-positionEnd": {
    marginRight: "-10px",
    color: theme.palette.text.secondary,

    "& .MuiIconButton-root": {
      width: "44px",
      height: "44px",
      margin: 0,
      borderRadius: "8px",
      color: "inherit",
    },
    "& svg": { fontSize: "22px" },
  },

  "& .MuiOutlinedInput-root:hover:not(.Mui-focused):not(.Mui-error) .MuiOutlinedInput-notchedOutline": {
    borderColor: theme.palette.primary.main,
  },

  "& .MuiOutlinedInput-root.Mui-error .MuiOutlinedInput-notchedOutline": {
    borderWidth: "2px",
  },

  // 수정할 수 없는 칸 (아이디, 구글 계정)
  "& .MuiOutlinedInput-root:has(input[readonly])": {
    backgroundColor: theme.palette.secondary.main,
    color: theme.palette.text.secondary,

    "& .MuiOutlinedInput-notchedOutline": {
      border: "none",
    },
  },

  "& .MuiFormHelperText-root": {
    margin: "8px 0 0",
    fontSize: "14px",
    lineHeight: 1.5,
    letterSpacing: "-0.02em",
  },
}));

// 성별·출생연도처럼 짧은 칸 두 개를 나란히 (폭이 아주 좁으면 한 줄에 하나씩)
export const TwoColumns = styled(Box)(() => ({
  display: "grid",
  gridTemplateColumns: "repeat(auto-fit, minmax(150px, 1fr))",
  gap: "20px 12px",
}));

// 버튼: 폭 전체, 높이 52px
const FormButton = styled(Button)(() => ({
  width: "100%",
  height: "52px",
  padding: "0 24px",
  fontSize: "16px",
  letterSpacing: "normal",
}));

export const SubmitButton = styled(FormButton)(({ theme }) => ({
  boxShadow: "none",

  "&:hover": { boxShadow: "none" },

  "&.Mui-disabled": {
    color: theme.palette.grey[600],
    backgroundColor: theme.palette.grey[100],
  },
}));

export const OutlineButton = styled(FormButton)(({ theme }) => ({
  borderColor: theme.palette.input.border,
  color: theme.palette.text.primary,

  "&:hover": {
    borderColor: theme.palette.primary.main,
    backgroundColor: theme.palette.background.subtle,
  },
}));

// 밑줄 글자 버튼 (비밀번호를 잊으셨나요?, 회원탈퇴, 동의하지 않고 로그아웃)
export const TextLinkButton = styled("button")(({ theme }) => ({
  height: "44px",
  padding: "0 8px",
  border: "none",
  background: "transparent",
  color: theme.palette.text.secondary,
  fontFamily: "inherit",
  fontSize: "15px",
  textDecoration: "underline",
  textUnderlineOffset: "3px",
  cursor: "pointer",
  transition: "color .2s ease",

  "&:hover": { color: theme.palette.primary.main },

  "&:disabled": {
    cursor: "default",
    opacity: 0.6,
  },
}));

// 창(Dialog) 안쪽 모양
export const DIALOG_PAPER_SX = {
  "& .MuiDialog-container": { padding: "20px" },
  "& .MuiDialog-paper": {
    width: "100%",
    maxHeight: "100%",
    margin: 0,
    padding: "28px",
    borderRadius: "16px",
  },
  "& .MuiBackdrop-root": { backgroundColor: "rgba(0, 0, 0, 0.55)" },
} as const;

export const DialogHeading = styled("h2")(({ theme }) => ({
  margin: 0,
  fontSize: "20px",
  fontWeight: 700,
  lineHeight: 1.4,
  color: theme.palette.text.primary,
}));
