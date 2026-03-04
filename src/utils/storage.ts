import type { Expense, StorageSchema } from '../types/expense';

const STORAGE_KEY = 'calcapp-data';
const SCHEMA_VERSION = 1;

export function getExpenses(): Expense[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const data: StorageSchema = JSON.parse(raw);
    if (data.version !== SCHEMA_VERSION) return [];
    return data.expenses;
  } catch {
    return [];
  }
}

export function saveExpenses(expenses: Expense[]): void {
  const data: StorageSchema = { version: SCHEMA_VERSION, expenses };
  localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
}

export function getSchemaVersion(): number {
  return SCHEMA_VERSION;
}
