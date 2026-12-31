"use client";

import { ThemeProvider } from "@mui/material/styles";
import CssBaseline from "@mui/material/CssBaseline";
import theme from "@/theme/theme";

import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { useState } from "react";

import DialogHost from "@/common/components/DialogHost";

export default function Providers({ children }: { children: React.ReactNode }) {
  const [queryClient] = useState(() => new QueryClient());

  return (
    <QueryClientProvider client={queryClient}>
      <ThemeProvider theme={theme}>
        <CssBaseline />
        {children}
        <DialogHost />
      </ThemeProvider>
    </QueryClientProvider>
  );
}
