/** All monetary values in the database are stored in INR (Indian Rupees). */

export const BASE_CURRENCY = "INR";
export const DISPLAY_CURRENCIES = ["INR", "USD"];

export function getUsdInrRate() {
  const rate = Number(process.env.NEXT_PUBLIC_USD_INR_RATE);
  return Number.isFinite(rate) && rate > 0 ? rate : 83;
}

export function inrToUsd(amountInr) {
  return (Number(amountInr) || 0) / getUsdInrRate();
}

export function usdToInr(amountUsd) {
  return (Number(amountUsd) || 0) * getUsdInrRate();
}

/**
 * Format an INR amount for display in INR or USD.
 */
export function formatCurrency(amountInInr, displayCurrency = "INR") {
  const inr = Number(amountInInr) || 0;
  const currency = displayCurrency === "USD" ? "USD" : "INR";
  const value = currency === "USD" ? inrToUsd(inr) : inr;
  const locale = currency === "INR" ? "en-IN" : "en-US";

  return new Intl.NumberFormat(locale, {
    style: "currency",
    currency,
    maximumFractionDigits: currency === "INR" ? 0 : 2,
    minimumFractionDigits: currency === "INR" ? 0 : 2,
  }).format(value);
}

/** Convert user input (in their selected currency) to INR for storage. */
export function parseInputToInr(value, inputCurrency) {
  const num = Number(value) || 0;
  return inputCurrency === "USD" ? usdToInr(num) : num;
}

export function getCurrencySymbol(displayCurrency = "INR") {
  return displayCurrency === "USD" ? "$" : "₹";
}

export function getCurrencyLabel(displayCurrency = "INR") {
  return displayCurrency === "USD" ? "US Dollar (USD)" : "Indian Rupee (INR)";
}

export function getBudgetFieldLabel(displayCurrency = "INR") {
  return displayCurrency === "USD"
    ? `Budget (${getCurrencySymbol("USD")})`
    : `Budget (${getCurrencySymbol("INR")})`;
}

export function getAmountFieldLabel(displayCurrency = "INR") {
  return displayCurrency === "USD"
    ? `Amount (${getCurrencySymbol("USD")})`
    : `Amount (${getCurrencySymbol("INR")})`;
}
