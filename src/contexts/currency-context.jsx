"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import {
  formatCurrency as formatCurrencyLib,
  parseInputToInr,
  getCurrencySymbol,
  getCurrencyLabel,
  getUsdInrRate,
} from "@/lib/currency";

const STORAGE_KEY = "voyagevault-display-currency";

const CurrencyContext = createContext(null);

export function CurrencyProvider({ children }) {
  const [currency, setCurrencyState] = useState("INR");
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved === "USD" || saved === "INR") {
      setCurrencyState(saved);
    }
    setReady(true);
  }, []);

  const setCurrency = useCallback((next) => {
    const value = next === "USD" ? "USD" : "INR";
    setCurrencyState(value);
    localStorage.setItem(STORAGE_KEY, value);
  }, []);

  const formatAmount = useCallback(
    (amountInInr) => formatCurrencyLib(amountInInr, currency),
    [currency]
  );

  const toInr = useCallback(
    (inputValue) => parseInputToInr(inputValue, currency),
    [currency]
  );

  const value = useMemo(
    () => ({
      currency,
      setCurrency,
      formatAmount,
      toInr,
      symbol: getCurrencySymbol(currency),
      label: getCurrencyLabel(currency),
      rate: getUsdInrRate(),
      ready,
      isInr: currency === "INR",
      isUsd: currency === "USD",
    }),
    [currency, setCurrency, formatAmount, toInr, ready]
  );

  return <CurrencyContext.Provider value={value}>{children}</CurrencyContext.Provider>;
}

export function useCurrency() {
  const ctx = useContext(CurrencyContext);
  if (!ctx) {
    throw new Error("useCurrency must be used within CurrencyProvider");
  }
  return ctx;
}
