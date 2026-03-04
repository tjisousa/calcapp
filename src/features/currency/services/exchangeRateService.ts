import type { CurrencyCode } from "../../expenses/types/expense";

const API_URL = "https://api.frankfurter.dev/v1/latest";
const CACHE_KEY = "calcapp-exchange-rates";
const CACHE_TTL = 60 * 60 * 1000; // 1 hour

export interface ExchangeRates {
  base: string;
  date: string;
  rates: Record<string, number>;
  fetchedAt: number;
}

function getCached(): ExchangeRates | null {
  try {
    const raw = localStorage.getItem(CACHE_KEY);
    if (!raw) return null;
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

function setCache(data: ExchangeRates): void {
  localStorage.setItem(CACHE_KEY, JSON.stringify(data));
}

export async function fetchRates(
  base: CurrencyCode = "EUR",
): Promise<ExchangeRates> {
  const cached = getCached();

  // Return cache if fresh and same base
  if (
    cached &&
    cached.base === base &&
    Date.now() - cached.fetchedAt < CACHE_TTL
  ) {
    return cached;
  }

  try {
    const res = await fetch(`${API_URL}?base=${base}&symbols=EUR,USD,GBP,CHF`);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const json = await res.json();

    const data: ExchangeRates = {
      base: json.base,
      date: json.date,
      rates: { ...json.rates, [base]: 1 },
      fetchedAt: Date.now(),
    };

    setCache(data);
    return data;
  } catch {
    // Graceful degradation: return cached rates if available
    if (cached) return cached;
    // Fallback with base-only rates
    return {
      base,
      date: new Date().toISOString().slice(0, 10),
      rates: { EUR: 1, USD: 1, GBP: 1, CHF: 1 },
      fetchedAt: 0,
    };
  }
}

export function convertAmount(
  amount: number,
  fromRate: number,
  toRate: number,
): number {
  return (amount / fromRate) * toRate;
}
