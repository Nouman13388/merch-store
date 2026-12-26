const formatter = new Intl.NumberFormat("en-US", {
  maximumFractionDigits: 0,
});

/**
 * Formats integer Pakistani Rupees (PKR), e.g. 6500 -> "Rs. 6,500".
 */
export const money = (amount: number): string => {
  if (!Number.isSafeInteger(amount)) {
    throw new TypeError("Money must be a safe integer in PKR");
  }
  const sign = amount < 0 ? "-" : "";
  return `${sign}Rs. ${formatter.format(Math.abs(amount))}`;
};
