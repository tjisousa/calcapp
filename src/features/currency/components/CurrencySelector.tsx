import type { CurrencyCode } from "../../expenses/types/expense";
import { useCurrency } from "../hooks/useCurrency";

const CURRENCIES: CurrencyCode[] = ["EUR", "USD", "GBP", "CHF"];

function timeAgo(timestamp: number): string {
  const seconds = Math.floor((Date.now() - timestamp) / 1000);
  if (seconds < 60) return "just now";
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.floor(minutes / 60);
  return `${hours}h ago`;
}

export default function CurrencySelector() {
  const { baseCurrency, setBaseCurrency, lastUpdated, isLoading } =
    useCurrency();

  return (
    <div className="currency-selector">
      <select
        value={baseCurrency}
        onChange={(e) => setBaseCurrency(e.target.value as CurrencyCode)}
        aria-label="Base currency"
      >
        {CURRENCIES.map((c) => (
          <option key={c} value={c}>
            {c}
          </option>
        ))}
      </select>
      <span className="currency-status">
        {isLoading
          ? "Loading..."
          : lastUpdated
            ? `Rates updated ${timeAgo(lastUpdated)}`
            : ""}
      </span>
    </div>
  );
}
