import type { Expense, StorageSchema } from '../../features/expenses/types/expense';
import type { StorageService } from './StorageService';
import { STORAGE_KEY, SCHEMA_VERSION, DEFAULT_CATEGORIES } from '../constants';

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

export class LocalStorageService implements StorageService {
  getExpenses(): Expense[] {
    return readStorage().expenses;
  }

  saveExpenses(expenses: Expense[]): void {
    const data = readStorage();
    data.expenses = expenses;
    writeStorage(data);
  }

  getCategories(): string[] {
    return readStorage().categories;
  }

  saveCategories(categories: string[]): void {
    const data = readStorage();
    data.categories = categories;
    writeStorage(data);
  }

  getSchemaVersion(): number {
    return SCHEMA_VERSION;
  }
}

// Default instance for convenience
export const storageService = new LocalStorageService();

// Named function exports for backward compatibility
export const getExpenses = () => storageService.getExpenses();
export const saveExpenses = (expenses: Expense[]) => storageService.saveExpenses(expenses);
export const getCategories = () => storageService.getCategories();
export const saveCategories = (categories: string[]) => storageService.saveCategories(categories);
export const getSchemaVersion = () => storageService.getSchemaVersion();
