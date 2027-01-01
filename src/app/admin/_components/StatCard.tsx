"use client";

import Box from "@mui/material/Box";
import { styled } from "@mui/material/styles";

interface StatCardProps {
  label: string;
  value: number;
  secondaryValue?: number;
}

export default function StatCard({ label, value, secondaryValue }: StatCardProps) {
  return (
    <CardContainer>
      <CardLabel>{label}</CardLabel>

      <Value>
        {value.toLocaleString("ko-KR")}

        {secondaryValue !== undefined && <SecondaryValue> / {secondaryValue.toLocaleString("ko-KR")}</SecondaryValue>}
      </Value>
    </CardContainer>
  );
}

const CardContainer = styled(Box)(({ theme }) => ({
  minWidth: 0,
  padding: "24px",
  borderRadius: "12px",
  backgroundColor: theme.palette.background.subtle,
}));

const CardLabel = styled("p")(({ theme }) => ({
  margin: 0,
  color: theme.palette.text.secondary,
  fontSize: "15px",
}));

const Value = styled("p")(({ theme }) => ({
  margin: "6px 0 0",
  color: theme.palette.primary.main,
  fontSize: "32px",
  fontWeight: 700,
  lineHeight: 1.3,
}));

const SecondaryValue = styled("span")(({ theme }) => ({
  color: theme.palette.text.secondary,
  fontSize: "20px",
}));
