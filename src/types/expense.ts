export type ExpenseId = string;
export type CurrencyCode = 'EUR' | 'USD' | 'GBP' | 'CHF';
export const BASE_CURRENCY: CurrencyCode = 'EUR';

export interface Expense {
  id: ExpenseId;
  amount: number;
  description: string;
  category: string;
  date: string;
  currency?: CurrencyCode;
  recurring?: RecurringConfig;
  createdAt: string;
}

export interface RecurringConfig {
  frequency: 'weekly' | 'monthly' | 'yearly';
  startDate: string;
  endDate?: string;
  isGenerated: boolean;
  templateId?: ExpenseId;
}

export const DEFAULT_CATEGORIES = ['Food', 'Transport', 'Housing', 'Entertainment', 'Other'];

export interface StorageSchema {
  version: number;
  expenses: Expense[];
  categories: string[];
}
