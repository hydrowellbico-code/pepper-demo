/**
 * Shopify `money` filter: formats an amount in cents with a store money format string
 * (`${{amount}}`, `€{{amount_with_comma_separator}}`, `{{amount_with_space_separator}} kr`, `₩{{amount_no_decimals}}`…).
 * Same rules as Shopify's Liquid filter / Dawn's `formatMoney()`.
 *
 * `stripZeros`: Shopify's `money_without_trailing_zeros` — drops a ".00" decimal part (only with "." decimals:
 * Pepper's markets show `$65`, `$110 AUD`, `£68` but `€81,00`, `1.900,00 CZK`, as rendered by the live store).
 */
export function formatMoney(cents: number, format: string, stripZeros = false): string {
  const value = Math.round(cents);
  const withDelimiters = (precision: number, thousands: string, decimal: string) => {
    const fixed = (Math.abs(value) / 100).toFixed(precision);
    const [int, dec] = fixed.split(".");
    const grouped = int.replace(/\B(?=(\d{3})+(?!\d))/g, thousands);
    const keepDec = dec && !(stripZeros && decimal === "." && /^0+$/.test(dec));
    return (value < 0 ? "-" : "") + grouped + (keepDec ? decimal + dec : "");
  };
  return format.replace(/\{\{\s*(\w+)\s*\}\}/, (_, placeholder: string) => {
    switch (placeholder) {
      case "amount":
        return withDelimiters(2, ",", ".");
      case "amount_no_decimals":
      case "amount_no_decimals_no_decimals":
        return withDelimiters(0, ",", ".");
      case "amount_with_comma_separator":
        return withDelimiters(2, ".", ",");
      case "amount_no_decimals_with_comma_separator":
        return withDelimiters(0, ".", ",");
      case "amount_with_space_separator":
        return withDelimiters(2, " ", ",");
      case "amount_no_decimals_with_space_separator":
        return withDelimiters(0, " ", "");
      case "amount_with_period_and_space_separator":
        return withDelimiters(2, " ", ".");
      case "amount_with_apostrophe_separator":
        return withDelimiters(2, "'", ".");
      default:
        return withDelimiters(2, ",", ".");
    }
  });
}
