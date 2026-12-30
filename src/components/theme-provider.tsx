"use client"

import { ThemeProvider as NextThemesProvider } from "next-themes"
import type { ThemeProviderProps } from "next-themes"

export function ThemeProvider({ children, ...props }: ThemeProviderProps) {
  const scriptProps = {
    ...props.scriptProps,
    type:
      props.scriptProps?.type ??
      (typeof window === "undefined" ? undefined : "text/plain"),
  }

  return (
    <NextThemesProvider {...props} scriptProps={scriptProps}>
      {children}
    </NextThemesProvider>
  )
}

