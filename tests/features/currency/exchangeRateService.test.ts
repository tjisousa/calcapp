import { describe, it, expect, beforeEach, vi } from 'vitest';
import { fetchRates, convertAmount } from '../../../src/features/currency/services/exchangeRateService';

describe('exchangeRateService', () => {
  beforeEach(() => {
    localStorage.clear();
    vi.restoreAllMocks();
  });

  describe('fetchRates', () => {
    it('fetches rates from API and caches them', async () => {
      const mockResponse = {
        base: 'EUR',
        date: '2026-03-04',
        rates: { USD: 1.08, GBP: 0.86, CHF: 0.95 },
      };

      vi.spyOn(globalThis, 'fetch').mockResolvedValue(
        new Response(JSON.stringify(mockResponse), { status: 200 }),
      );

      const result = await fetchRates('EUR');

      expect(result.base).toBe('EUR');
      expect(result.rates.USD).toBe(1.08);
      expect(result.rates.EUR).toBe(1); // Self-rate added
      expect(result.fetchedAt).toBeGreaterThan(0);

      // Verify cached
      const cached = localStorage.getItem('calcapp-exchange-rates');
      expect(cached).not.toBeNull();
    });

    it('returns cached rates if fresh (< 1 hour)', async () => {
      const cached = {
        base: 'EUR',
        date: '2026-03-04',
        rates: { EUR: 1, USD: 1.08, GBP: 0.86, CHF: 0.95 },
        fetchedAt: Date.now(), // Fresh
      };
      localStorage.setItem('calcapp-exchange-rates', JSON.stringify(cached));

      const fetchSpy = vi.spyOn(globalThis, 'fetch');
      const result = await fetchRates('EUR');

      expect(fetchSpy).not.toHaveBeenCalled();
      expect(result.rates.USD).toBe(1.08);
    });

    it('fetches new rates if cache is stale (> 1 hour)', async () => {
      const staleCache = {
        base: 'EUR',
        date: '2026-03-04',
        rates: { EUR: 1, USD: 1.05, GBP: 0.84, CHF: 0.93 },
        fetchedAt: Date.now() - 2 * 60 * 60 * 1000, // 2 hours ago
      };
      localStorage.setItem('calcapp-exchange-rates', JSON.stringify(staleCache));

      const mockResponse = {
        base: 'EUR',
        date: '2026-03-04',
        rates: { USD: 1.08, GBP: 0.86, CHF: 0.95 },
      };
      vi.spyOn(globalThis, 'fetch').mockResolvedValue(
        new Response(JSON.stringify(mockResponse), { status: 200 }),
      );

      const result = await fetchRates('EUR');
      expect(result.rates.USD).toBe(1.08); // Updated rates
    });

    it('falls back to cached rates if API fails', async () => {
      const cached = {
        base: 'EUR',
        date: '2026-03-04',
        rates: { EUR: 1, USD: 1.05, GBP: 0.84, CHF: 0.93 },
        fetchedAt: Date.now() - 2 * 60 * 60 * 1000, // Stale but exists
      };
      localStorage.setItem('calcapp-exchange-rates', JSON.stringify(cached));

      vi.spyOn(globalThis, 'fetch').mockRejectedValue(new Error('Network error'));

      const result = await fetchRates('EUR');
      expect(result.rates.USD).toBe(1.05); // Falls back to cached
    });

    it('returns fallback rates if no cache and API fails', async () => {
      vi.spyOn(globalThis, 'fetch').mockRejectedValue(new Error('Network error'));

      const result = await fetchRates('EUR');
      expect(result.rates.EUR).toBe(1);
      expect(result.rates.USD).toBe(1);
      expect(result.fetchedAt).toBe(0);
    });
  });

  describe('convertAmount', () => {
    it('converts between currencies using rates', () => {
      // 100 EUR to USD at rate EUR=1, USD=1.08
      const result = convertAmount(100, 1, 1.08);
      expect(result).toBeCloseTo(108);
    });

    it('returns same amount for same currency', () => {
      const result = convertAmount(50, 1, 1);
      expect(result).toBe(50);
    });
  });
});
