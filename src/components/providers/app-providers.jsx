"use client";

import { AuthSessionProvider } from "./session-provider";
import { CurrencyProvider } from "@/contexts/currency-context";

export function AppProviders({ children }) {
  return (
    <AuthSessionProvider>
      <CurrencyProvider>{children}</CurrencyProvider>
    </AuthSessionProvider>
  );
}
