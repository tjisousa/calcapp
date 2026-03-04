import type { Expense, StorageSchema } from '../../features/expenses/types/expense';
import { DEFAULT_CATEGORIES } from '../../features/expenses/types/expense';

const STORAGE_KEY = 'calcapp-data';
const SCHEMA_VERSION = 2;

function readStorage(): StorageSchema {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return { version: SCHEMA_VERSION, expenses: [], categories: [...DEFAULT_CATEGORIES] };
    const data = JSON.parse(raw);
    // Reject unknown future versions
    if (data.version !== 1 && data.version !== SCHEMA_VERSION) {
      return { version: SCHEMA_VERSION, expenses: [], categories: [...DEFAULT_CATEGORIES] };
    }
    // Migrate v1 → v2: add categories if missing
    if (data.version === 1 || !data.categories) {
      return {
        version: SCHEMA_VERSION,
        expenses: data.expenses || [],
        categories: [...DEFAULT_CATEGORIES],
      };
    }
    return data;
  } catch {
    return { version: SCHEMA_VERSION, expenses: [], categories: [...DEFAULT_CATEGORIES] };
  }
}

function writeStorage(data: StorageSchema): void {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
}

export function getExpenses(): Expense[] {
  return readStorage().expenses;
}

export function saveExpenses(expenses: Expense[]): void {
  const data = readStorage();
  data.expenses = expenses;
  writeStorage(data);
}

export function getCategories(): string[] {
  return readStorage().categories;
}

export function saveCategories(categories: string[]): void {
  const data = readStorage();
  data.categories = categories;
  writeStorage(data);
}

export function getSchemaVersion(): number {
  return SCHEMA_VERSION;
}
