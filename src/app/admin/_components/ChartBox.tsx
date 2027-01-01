"use client";

import type { ReactNode } from "react";

import { alpha, styled } from "@mui/material/styles";

interface ChartBoxProps {
  title: string;
  children: ReactNode;
}

export default function ChartBox({ title, children }: ChartBoxProps) {
  return (
    <ChartContainer>
      <ChartTitle>{title}</ChartTitle>

      {children}
    </ChartContainer>
  );
}

const ChartContainer = styled("section")(({ theme }) => ({
  minWidth: 0,
  padding: "24px",
  borderRadius: "12px",
  backgroundColor: theme.palette.background.paper,
  boxShadow: `0 4px 20px ${alpha(theme.palette.primary.main, 0.08)}`,
}));

const ChartTitle = styled("h2")(({ theme }) => ({
  margin: 0,
  color: theme.palette.text.primary,
  fontSize: "18px",
  fontWeight: 700,
  lineHeight: 1.4,
}));
