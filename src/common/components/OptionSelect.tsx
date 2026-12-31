// 입력칸과 같은 모양으로 보이는 선택 목록 (성별·출생연도 등)
// 화면마다 입력칸 스타일이 달라서, 그 화면의 입력칸 컴포넌트를 InputComponent로 받아 select로 씀
"use client";

import type { ComponentType } from "react";
import type { TextFieldProps } from "@mui/material/TextField";
import MenuItem from "@mui/material/MenuItem";
import ExpandMoreIcon from "@mui/icons-material/ExpandMore";

import { SELECT_MENU_SX } from "./menuSx";

type Option = { value: string; label: string };

type OptionSelectProps = {
  InputComponent: ComponentType<TextFieldProps>;
  id: string;
  name: string;
  value: string;
  options: readonly Option[];
  onChange: (value: string) => void;
  placeholder?: string;
  disabled?: boolean;
  // 목록 맨 위에 "선택 안 함"을 보여줄지 (꼭 골라야 하는 항목이면 false)
  allowEmpty?: boolean;
};

export default function OptionSelect({
  InputComponent,
  id,
  name,
  value,
  options,
  onChange,
  placeholder = "선택해주세요",
  disabled = false,
  allowEmpty = true,
}: OptionSelectProps) {
  return (
    <InputComponent
      id={id}
      name={name}
      select
      fullWidth
      size="small"
      value={value}
      disabled={disabled}
      onChange={(e) => onChange(e.target.value)}
      SelectProps={{
        displayEmpty: true,
        IconComponent: ExpandMoreIcon,
        renderValue: (selected) => {
          const label = options.find((option) => option.value === selected)?.label;
          return label ?? <span className="option-select-placeholder">{placeholder}</span>;
        },
        MenuProps: { sx: SELECT_MENU_SX },
      }}
      sx={{
        // 입력칸과 같은 높이·여백을 유지하고, 오른쪽 화살표 자리를 비워 둠
        "& .MuiSelect-select": {
          display: "flex",
          alignItems: "center",
          paddingRight: "40px !important",
        },
        "& .MuiSelect-icon": {
          right: "12px",
          fontSize: "20px",
          color: "text.primary",
        },
        "& .option-select-placeholder": {
          color: "input.placeholder",
        },
      }}
    >
      {allowEmpty && <MenuItem value="">선택 안 함</MenuItem>}
      {options.map((option) => (
        <MenuItem key={option.value} value={option.value}>
          {option.label}
        </MenuItem>
      ))}
    </InputComponent>
  );
}
