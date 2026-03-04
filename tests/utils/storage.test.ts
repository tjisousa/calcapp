import { getExpenses, saveExpenses, getSchemaVersion } from '../../src/utils/storage';
import type { Expense } from '../../src/types/expense';

describe('StorageService', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  describe('getExpenses()', () => {
    it('returns empty array when localStorage is empty', () => {
      const result = getExpenses();
      expect(result).toEqual([]);
    });

    it('returns stored expenses', () => {
      const expenses: Expense[] = [
        {
          id: '1',
          amount: 42.5,
          description: 'Groceries',
          category: 'Food',
          date: '2026-03-04',
          createdAt: '2026-03-04T10:00:00.000Z',
        },
        {
          id: '2',
          amount: 15.0,
          description: 'Bus ticket',
          category: 'Transport',
          date: '2026-03-03',
          currency: 'USD',
          createdAt: '2026-03-03T08:30:00.000Z',
        },
      ];

      localStorage.setItem(
        'calcapp-data',
        JSON.stringify({ version: 1, expenses }),
      );

      const result = getExpenses();
      expect(result).toEqual(expenses);
    });

    it('handles corrupt data by returning empty array', () => {
      localStorage.setItem('calcapp-data', '{not valid json!!!');

      const result = getExpenses();
      expect(result).toEqual([]);
    });

    it('handles missing schema version by returning empty array', () => {
      localStorage.setItem(
        'calcapp-data',
        JSON.stringify({ version: 999, expenses: [{ id: 'x' }] }),
      );

      const result = getExpenses();
      expect(result).toEqual([]);
    });
  });

  describe('saveExpenses()', () => {
    it('persists expenses to localStorage', () => {
      const expenses: Expense[] = [
        {
          id: '1',
          amount: 99.99,
          description: 'Rent',
          category: 'Housing',
          date: '2026-03-01',
          createdAt: '2026-03-01T00:00:00.000Z',
        },
      ];

      saveExpenses(expenses);

      const raw = localStorage.getItem('calcapp-data');
      expect(raw).not.toBeNull();

      const parsed = JSON.parse(raw!);
      expect(parsed.version).toBe(1);
      expect(parsed.expenses).toEqual(expenses);
    });
  });

  describe('getSchemaVersion()', () => {
    it('returns current schema version', () => {
      const version = getSchemaVersion();
      expect(version).toBe(1);
    });
  });
});
