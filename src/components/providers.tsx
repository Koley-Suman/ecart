"use client";

import React from "react";
import { ThemeProvider } from "next-themes";
import { Toaster } from "sonner";
import { StoreProvider } from "@/context/store-context";
import { ScrollProgressBar } from "@/components/motion/gsap-primitives";

export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <ThemeProvider attribute="class" defaultTheme="light" enableSystem disableTransitionOnChange>
      <StoreProvider>
        <ScrollProgressBar />
        {children}
        <Toaster
          position="bottom-right"
          richColors
          closeButton
          toastOptions={{
            className: "rounded-xl border border-border shadow-lg font-sans",
          }}
        />
      </StoreProvider>
    </ThemeProvider>
  );
}
