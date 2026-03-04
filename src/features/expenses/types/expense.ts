import {
  DEFAULT_CATEGORIES as _DEFAULT_CATEGORIES,
  BASE_CURRENCY as _BASE_CURRENCY,
} from "../../../shared/constants";

export type ExpenseId = string;
export type CurrencyCode = "EUR" | "USD" | "GBP" | "CHF";
export const BASE_CURRENCY: CurrencyCode = _BASE_CURRENCY;

export interface Expense {
  id: ExpenseId;
  amount: number;
  description: string;
  category: string;
  date: string;
  currency: CurrencyCode;
  exchangeRate?: number;
  recurring?: RecurringConfig;
  createdAt: string;
}

export interface RecurringConfig {
  frequency: "weekly" | "monthly" | "yearly";
  startDate: string;
  endDate?: string;
  isGenerated: boolean;
  templateId?: ExpenseId;
}

export interface BudgetLimit {
  category: string;
  month: string;
  limit: number;
}

export const DEFAULT_CATEGORIES: readonly string[] = _DEFAULT_CATEGORIES;

export interface StorageSchema {
  version: number;
  expenses: Expense[];
  categories: string[];
  budgets: BudgetLimit[];
  theme: "light" | "dark";
  baseCurrency: CurrencyCode;
}
