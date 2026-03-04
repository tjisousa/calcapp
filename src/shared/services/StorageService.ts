import type { Expense } from '../../features/expenses/types/expense';

export interface StorageService {
  getExpenses(): Expense[];
  saveExpenses(expenses: Expense[]): void;
  getCategories(): string[];
  saveCategories(categories: string[]): void;
  getSchemaVersion(): number;
}
