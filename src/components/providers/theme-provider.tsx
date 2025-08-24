"use client";

import React from "react";
import { ThemeProvider as NextThemesProvider } from "next-themes";
import type { ThemeProviderProps as NextThemesProviderProps } from "next-themes/dist/types";

export interface ThemeProviderProps extends Omit<NextThemesProviderProps, "children"> {
  children: React.ReactNode;
}

export const ThemeProvider = ({ 
  children, 
  ...props 
}: ThemeProviderProps) => {
  return (
    <NextThemesProvider
      attribute="class"
      defaultTheme="system"
      enableSystem
      disableTransitionOnChange
      {...props}
    >
      {children}
    </NextThemesProvider>
  );
};