// 회원가입·약관 동의(구글 첫 로그인) 화면이 같이 쓰는 폼 스타일
// (회원가입 화면에 있던 스타일드 컴포넌트를 그대로 옮김 — 값 변경 없음)

import { styled } from "@mui/material/styles";
import Box from "@mui/material/Box";
import Typography from "@mui/material/Typography";
import TextField from "@mui/material/TextField";
import Button from "@mui/material/Button";
import FormControlLabel from "@mui/material/FormControlLabel";

export const Wrap = styled(Box)(({ theme }) => ({
  maxWidth: "565px",
  width: "100%",
  margin: "0 auto 180px",
  textAlign: "center",

  [theme.breakpoints.down("md")]: {
    margin: "0 auto 140px",
  },

  [theme.breakpoints.down("sm")]: {
    width: "100%",
    margin: "0 auto 100px",
  },
}));

export const Form = styled("form")(() => ({
  display: "block",
}));

export const Title = styled(Typography)(({ theme }) => ({
  fontWeight: 500,
  fontSize: "2rem",
  marginBottom: "40px",

  [theme.breakpoints.down("md")]: {
    marginBottom: "30px",
    fontSize: "1.75rem",
  },

  [theme.breakpoints.down("sm")]: {
    marginBottom: "20px",
    fontSize: "1.3rem",
  },
}));

export const Field = styled(Box)(({ theme }) => ({
  textAlign: "left",
  marginBottom: "25px",
  display: "flex",
  alignItems: "center",

  [theme.breakpoints.down("md")]: {
    marginBottom: "20px",
  },

  [theme.breakpoints.down("sm")]: {
    gap: "12px",
    flexDirection: "column",
    alignItems: "flex-start",
  },
}));

export const Label = styled("label")(({ theme }) => ({
  width: "125px",
  display: "inline-block",
  fontSize: "14px",
  fontWeight: 500,
  letterSpacing: "0",
  color: theme.palette.grey[800],
}));

export const InputWrap = styled("div")(({ theme }) => ({
  width: "calc(100% - 125px)",
  display: "flex",
  flexWrap: "wrap",
  gap: "12px",

  [theme.breakpoints.down("md")]: {
    width: "100%",
  },
}));

// const Row = styled("div")(({ theme }) => ({
//   display: "flex",
//   gap: "12px",

//   [theme.breakpoints.down("md")]: {
//     width: "100%",
//   },
// }));

export const InputField = styled(TextField)(({ theme }) => ({
  "& .MuiOutlinedInput-input": {
    height: "48px",
    padding: "15px 20px",
    boxSizing: "border-box",

    "&::placeholder": {
      color: "#999",
      opacity: 1,
      fontSize: "1rem",
    },
  },

  "& .MuiOutlinedInput-notchedOutline": {
    border: `1px solid ${theme.palette.grey[100]}`,
    borderRadius: "5px",
    transition: "all .3s ease",
  },

  "& .MuiOutlinedInput-root:hover .MuiOutlinedInput-notchedOutline": {
    border: `1px solid ${theme.palette.primary.main}`,
  },

  "& .MuiOutlinedInput-root.Mui-focused .MuiOutlinedInput-notchedOutline": {
    border: `1px solid ${theme.palette.primary.main}`,
  },

  "& .MuiFormHelperText-root": {
    marginLeft: 0,
  },

  [theme.breakpoints.down("md")]: {
    width: "100%",

    "& .MuiOutlinedInput-input": {
      height: "42px",
      padding: "15px",
    },
  },

  [theme.breakpoints.down("sm")]: {
    "& .MuiOutlinedInput-input": {
      height: "38px",
    },
  },
}));

// const VerifyButton = styled(Button)(({ theme }) => ({
//   width: "148px",
//   height: "48px",
//   color: theme.palette.grey[600],
//   background: theme.palette.secondary.main,
//   border: "none",
//   borderRadius: "5px",
//   boxShadow: "none",
//   transition: "all .3s ease",

//   "&:hover": {
//     boxShadow: "none",
//     transition: "all .3s ease",
//     background: theme.palette.primary.main,
//     color: theme.palette.background.default,
//   },

//   [theme.breakpoints.down("md")]: {
//     height: "42px",
//   },

//   [theme.breakpoints.down("sm")]: {
//     height: "38px",
//   },
// }));

// const SearchAddressButton = styled(Button)(({ theme }) => ({
//   width: "148px",
//   height: "48px",
//   borderRadius: "5px",
//   border: "1px solid",
//   boxShadow: "none",

//   "&:hover": {
//     boxShadow: "none",
//     transition: "color .3s ease",
//     background: theme.palette.primary.main,
//     color: theme.palette.background.default,
//   },

//   [theme.breakpoints.down("md")]: {
//     height: "42px",
//   },

//   [theme.breakpoints.down("sm")]: {
//     height: "38px",
//   },
// }));

export const AgreeArea = styled(Box)(() => ({}));

export const AgreeLabel = styled("label")(({ theme }) => ({
  display: "inline-block",
  fontSize: "1rem",
  fontWeight: 500,
  letterSpacing: "0",
  color: theme.palette.grey[700],
  textAlign: "left",
  width: "100%",
  marginBottom: "20px",

  [theme.breakpoints.down("sm")]: {
    marginTop: "16px",
  },
}));

export const AgreeCheckbox = styled("div")(() => ({
  display: "flex",
  flexDirection: "column",
  gap: "15px",

  "& label span:first-of-type": {
    borderRadius: "100%",
  },
}));

export const StyledFormControlLabel = styled(FormControlLabel, {
  shouldForwardProp: (prop) => prop !== "checked" && prop !== "isAll",
})<{ checked?: boolean; isAll?: boolean }>(({ theme, checked, isAll }) => ({
  margin: 0,

  "& .MuiFormControlLabel-label": {
    color: checked
      ? theme.palette.primary.main
      : isAll
        ? theme.palette.grey[700]
        : theme.palette.grey[500],
    textAlign: "left",
    fontSize: "1rem",
    transition: "all .3s ease",
  },
}));

// 체크박스 아이콘
export const CircleIcon = styled("span")(({ theme }) => ({
  width: "24px",
  height: "24px",
  borderRadius: "100%",
  border: `1px solid ${theme.palette.grey[100]}`,
  display: "inline-block",
  boxSizing: "border-box",

  [theme.breakpoints.down("md")]: {
    width: "20px",
    height: "20px",
  },

  [theme.breakpoints.down("sm")]: {
    width: "16px",
    height: "16px",
  },
}));

export const CircleCheckedIcon = styled("span")(({ theme }) => ({
  width: "24px",
  height: "24px",
  borderRadius: "50%",
  border: `1px solid ${theme.palette.primary.main}`,
  background: theme.palette.primary.main,
  display: "inline-flex",
  alignItems: "center",
  justifyContent: "center",
  boxSizing: "border-box",

  "&::after": {
    content: '""',
    width: "8px",
    height: "8px",
    border: "2px solid white",
    marginBottom: "2px",
    borderTop: "none",
    borderLeft: "none",
    transform: "rotate(45deg)",
  },

  [theme.breakpoints.down("md")]: {
    width: "20px",
    height: "20px",
  },

  [theme.breakpoints.down("sm")]: {
    width: "16px",
    height: "16px",
  },
}));

export const AgreeErrorText = styled(Typography)(({ theme }) => ({
  marginTop: "-8px",
  fontSize: "0.875rem",
  color: theme.palette.error.main,
  textAlign: "left",
}));

export const SubmitButton = styled(Button)(({ theme }) => ({
  maxWidth: "200px",
  position: "relative",
  overflow: "hidden",
  height: "48px",
  fontSize: "1.125rem",
  fontWeight: 500,
  border: `1px solid ${theme.palette.primary.main}`,
  borderRadius: "5px",
  transition: "all .3s ease",
  boxShadow: "none",
  marginTop: "72px",

  "&:hover": {
    boxShadow: "none !important",
    transition: "all .3s ease",
    background: theme.palette.background.default,
    color: theme.palette.primary.main,
  },

  "&.Mui-disabled": {
    color: theme.palette.grey[400],
    background: theme.palette.grey[100],
    borderColor: theme.palette.grey[200],
  },

  [theme.breakpoints.down("md")]: {
    height: "42px",
  },

  [theme.breakpoints.down("sm")]: {
    height: "38px",
  },
}));
