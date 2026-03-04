import type {
  Expense,
  BudgetLimit,
  CurrencyCode,
  StorageSchema,
} from "../../features/expenses/types/expense";
import type { StorageService } from "./StorageService";
import { STORAGE_KEY, SCHEMA_VERSION, DEFAULT_CATEGORIES } from "../constants";

function defaultSchema(): StorageSchema {
  return {
    version: SCHEMA_VERSION,
    expenses: [],
    categories: [...DEFAULT_CATEGORIES],
    budgets: [],
    theme: "light",
    baseCurrency: "EUR",
  };
}

function readStorage(): StorageSchema {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return defaultSchema();
    const data = JSON.parse(raw);
    // Reject unknown future versions
    if (data.version > SCHEMA_VERSION) return defaultSchema();
    // Migrate older versions
    return {
      version: SCHEMA_VERSION,
      expenses: data.expenses || [],
      categories: data.categories || [...DEFAULT_CATEGORIES],
      budgets: data.budgets || [],
      theme: data.theme || "light",
      baseCurrency: data.baseCurrency || "EUR",
    };
  } catch {
    return defaultSchema();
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

  getBudgets(): BudgetLimit[] {
    return readStorage().budgets;
  }

  saveBudgets(budgets: BudgetLimit[]): void {
    const data = readStorage();
    data.budgets = budgets;
    writeStorage(data);
  }

  getTheme(): "light" | "dark" {
    return readStorage().theme;
  }

  saveTheme(theme: "light" | "dark"): void {
    const data = readStorage();
    data.theme = theme;
    writeStorage(data);
  }

  getBaseCurrency(): CurrencyCode {
    return readStorage().baseCurrency;
  }

  saveBaseCurrency(currency: CurrencyCode): void {
    const data = readStorage();
    data.baseCurrency = currency;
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
export const saveExpenses = (expenses: Expense[]) =>
  storageService.saveExpenses(expenses);
export const getCategories = () => storageService.getCategories();
export const saveCategories = (categories: string[]) =>
  storageService.saveCategories(categories);
export const getSchemaVersion = () => storageService.getSchemaVersion();
