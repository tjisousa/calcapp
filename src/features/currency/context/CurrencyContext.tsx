import { createContext, useContext, useState, useEffect, useCallback, type ReactNode } from 'react';
import type { CurrencyCode } from '../../expenses/types/expense';
import { fetchRates, type ExchangeRates } from '../services/exchangeRateService';

interface CurrencyState {
  baseCurrency: CurrencyCode;
  rates: ExchangeRates | null;
  isLoading: boolean;
  lastUpdated: number | null;
}

interface CurrencyActions {
  setBaseCurrency: (currency: CurrencyCode) => void;
}

const STORAGE_KEY = 'calcapp-base-currency';

const CurrencyStateContext = createContext<CurrencyState | null>(null);
const CurrencyActionsContext = createContext<CurrencyActions | null>(null);

function getStoredCurrency(): CurrencyCode {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored === 'EUR' || stored === 'USD' || stored === 'GBP' || stored === 'CHF') return stored;
  } catch {
    // ignore
  }
  return 'EUR';
}

export function CurrencyProvider({ children }: { children: ReactNode }) {
  const [baseCurrency, setBaseCurrencyState] = useState<CurrencyCode>(getStoredCurrency);
  const [rates, setRates] = useState<ExchangeRates | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const loadRates = useCallback(async (currency: CurrencyCode) => {
    setIsLoading(true);
    const data = await fetchRates(currency);
    setRates(data);
    setIsLoading(false);
  }, []);

  useEffect(() => {
    loadRates(baseCurrency);
  }, [baseCurrency, loadRates]);

  const setBaseCurrency = useCallback((currency: CurrencyCode) => {
    localStorage.setItem(STORAGE_KEY, currency);
    setBaseCurrencyState(currency);
  }, []);

  const state: CurrencyState = {
    baseCurrency,
    rates,
    isLoading,
    lastUpdated: rates?.fetchedAt ?? null,
  };

  const actions: CurrencyActions = { setBaseCurrency };

  return (
    <CurrencyStateContext value={state}>
      <CurrencyActionsContext value={actions}>
        {children}
      </CurrencyActionsContext>
    </CurrencyStateContext>
  );
}

export function useCurrencyState(): CurrencyState {
  const context = useContext(CurrencyStateContext);
  if (!context) throw new Error('useCurrencyState must be used within CurrencyProvider');
  return context;
}

export function useCurrencyActions(): CurrencyActions {
  const context = useContext(CurrencyActionsContext);
  if (!context) throw new Error('useCurrencyActions must be used within CurrencyProvider');
  return context;
}
