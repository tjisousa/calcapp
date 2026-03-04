import type {
  Expense,
  BudgetLimit,
  CurrencyCode,
} from "../../features/expenses/types/expense";

export interface StorageService {
  getExpenses(): Expense[];
  saveExpenses(expenses: Expense[]): void;
  getCategories(): string[];
  saveCategories(categories: string[]): void;
  getBudgets(): BudgetLimit[];
  saveBudgets(budgets: BudgetLimit[]): void;
  getTheme(): "light" | "dark";
  saveTheme(theme: "light" | "dark"): void;
  getBaseCurrency(): CurrencyCode;
  saveBaseCurrency(currency: CurrencyCode): void;
  getSchemaVersion(): number;
}
