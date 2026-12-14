/** How consultation fees are shown. Amounts are the doctor's own PKR fee. No converted currency. */
export const FEE_NOTE =
  "The symptom check is free. Each doctor sets a consultation fee in Pakistani rupees (PKR). You pay that amount by Easypaisa, JazzCash, or bank transfer after you book. If no fee is listed, none is due.";

export function formatPkr(amount: number): string {
  return `PKR ${amount.toLocaleString("en-GB")}`;
}
