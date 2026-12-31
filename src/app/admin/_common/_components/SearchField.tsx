"use client";

// mui
import SearchRoundedIcon from "@mui/icons-material/SearchRounded";
import InputAdornment from "@mui/material/InputAdornment";
import { styled } from "@mui/material/styles";

import { InputField } from "@/common/components/form/formStyles";

type SearchFieldProps = {
  value: string;
  placeholder: string;
  onChange: (value: string) => void;
};

export default function SearchField({ value, placeholder, onChange }: SearchFieldProps) {
  return (
    <SearchTextField
      type="search"
      value={value}
      placeholder={placeholder}
      autoComplete="off"
      onChange={(event) => onChange(event.target.value)}
      slotProps={{
        htmlInput: {
          "aria-label": placeholder,
        },
        input: {
          startAdornment: (
            <InputAdornment position="start">
              <SearchRoundedIcon />
            </InputAdornment>
          ),
        },
      }}
    />
  );
}

const SearchTextField = styled(InputField)(({ theme }) => ({
  width: "100%",
  maxWidth: "340px",

  "& .MuiOutlinedInput-root": { paddingLeft: "14px" },

  "& .MuiInputAdornment-root": {
    marginRight: 0,
    color: theme.palette.text.secondary,
    pointerEvents: "none",

    "& svg": { fontSize: "20px" },
  },

  "& .MuiOutlinedInput-input": {
    height: "48px",
    padding: "0 16px 0 10px",
  },

  "& input[type='search']::-webkit-search-cancel-button": {
    display: "none",
    WebkitAppearance: "none",
    appearance: "none",
  },
}));
