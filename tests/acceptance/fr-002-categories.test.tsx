import { render, screen, fireEvent } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import CategoryManager from '../../src/features/categories/components/CategoryManager';
import { getCategories, getExpenses } from '../../src/shared/services/LocalStorageService';
import type { Expense } from '../../src/features/expenses/types/expense';

const STORAGE_KEY = 'calcapp-data';

function seedStorage(categories: string[], expenses: Expense[] = []) {
  localStorage.setItem(
    STORAGE_KEY,
    JSON.stringify({ version: 2, expenses, categories }),
  );
}

function renderManager() {
  return render(
    <MemoryRouter>
      <CategoryManager />
    </MemoryRouter>,
  );
}

describe('FR-002: Category Management', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  describe('default categories', () => {
    it('displays the five default categories', () => {
      renderManager();

      expect(screen.getByText('Food')).toBeInTheDocument();
      expect(screen.getByText('Transport')).toBeInTheDocument();
      expect(screen.getByText('Housing')).toBeInTheDocument();
      expect(screen.getByText('Entertainment')).toBeInTheDocument();
      expect(screen.getByText('Other')).toBeInTheDocument();
    });
  });

  describe('adding categories', () => {
    it('allows user to add a new category by typing and clicking Add', () => {
      renderManager();

      const input = screen.getByLabelText(/new category/i);
      const addButton = screen.getByRole('button', { name: /add/i });

      fireEvent.change(input, { target: { value: 'Groceries' } });
      fireEvent.click(addButton);

      expect(screen.getByText('Groceries')).toBeInTheDocument();

      // Verify it was persisted to storage
      const stored = getCategories();
      expect(stored).toContain('Groceries');
    });

    it('rejects duplicate category names and shows error', () => {
      renderManager();

      const input = screen.getByLabelText(/new category/i);
      const addButton = screen.getByRole('button', { name: /add/i });

      fireEvent.change(input, { target: { value: 'Food' } });
      fireEvent.click(addButton);

      const alert = screen.getByRole('alert');
      expect(alert).toHaveTextContent(/already exists/i);
    });

    it('rejects empty category name and shows error', () => {
      renderManager();

      const input = screen.getByLabelText(/new category/i);
      const addButton = screen.getByRole('button', { name: /add/i });

      fireEvent.change(input, { target: { value: '   ' } });
      fireEvent.click(addButton);

      const alert = screen.getByRole('alert');
      expect(alert).toHaveTextContent(/cannot be empty/i);
    });
  });

  describe('deleting categories', () => {
    it('allows user to delete a custom category', () => {
      seedStorage(['Food', 'Transport', 'Housing', 'Entertainment', 'Other', 'Groceries']);
      renderManager();

      expect(screen.getByText('Groceries')).toBeInTheDocument();

      // Find the delete button for Groceries
      const groceriesItem = screen.getByText('Groceries').closest('li')!;
      const deleteButton = groceriesItem.querySelector('button')!;

      const confirmSpy = vi.spyOn(window, 'confirm').mockReturnValue(true);
      fireEvent.click(deleteButton);

      expect(screen.queryByText('Groceries')).not.toBeInTheDocument();

      // Verify persisted
      const stored = getCategories();
      expect(stored).not.toContain('Groceries');

      confirmSpy.mockRestore();
    });

    it('reassigns expenses with deleted category to "Other"', () => {
      const expenses: Expense[] = [
        {
          id: '1',
          amount: 50,
          description: 'Weekly groceries',
          category: 'Groceries',
          date: '2026-03-01',
          currency: 'EUR',
          createdAt: '2026-03-01T10:00:00.000Z',
        },
        {
          id: '2',
          amount: 20,
          description: 'Snacks',
          category: 'Groceries',
          date: '2026-03-02',
          currency: 'EUR',
          createdAt: '2026-03-02T10:00:00.000Z',
        },
        {
          id: '3',
          amount: 10,
          description: 'Bus',
          category: 'Transport',
          date: '2026-03-03',
          currency: 'EUR',
          createdAt: '2026-03-03T10:00:00.000Z',
        },
      ];

      seedStorage(
        ['Food', 'Transport', 'Housing', 'Entertainment', 'Other', 'Groceries'],
        expenses,
      );

      renderManager();

      const groceriesItem = screen.getByText('Groceries').closest('li')!;
      const deleteButton = groceriesItem.querySelector('button')!;

      const confirmSpy = vi.spyOn(window, 'confirm').mockReturnValue(true);
      fireEvent.click(deleteButton);

      // Verify expenses were reassigned to Other
      const storedExpenses = getExpenses();
      const reassigned = storedExpenses.filter((e) => e.id === '1' || e.id === '2');
      expect(reassigned).toHaveLength(2);
      reassigned.forEach((e) => {
        expect(e.category).toBe('Other');
      });

      // Transport expense should remain unchanged
      const transportExpense = storedExpenses.find((e) => e.id === '3');
      expect(transportExpense!.category).toBe('Transport');

      confirmSpy.mockRestore();
    });

    it('shows confirmation dialog: "X expense(s) will be moved to \'Other\'. Continue?"', () => {
      const expenses: Expense[] = [
        {
          id: '1',
          amount: 50,
          description: 'Weekly groceries',
          category: 'Groceries',
          date: '2026-03-01',
          currency: 'EUR',
          createdAt: '2026-03-01T10:00:00.000Z',
        },
        {
          id: '2',
          amount: 20,
          description: 'More groceries',
          category: 'Groceries',
          date: '2026-03-02',
          currency: 'EUR',
          createdAt: '2026-03-02T10:00:00.000Z',
        },
      ];

      seedStorage(
        ['Food', 'Transport', 'Housing', 'Entertainment', 'Other', 'Groceries'],
        expenses,
      );

      renderManager();

      const groceriesItem = screen.getByText('Groceries').closest('li')!;
      const deleteButton = groceriesItem.querySelector('button')!;

      const confirmSpy = vi.spyOn(window, 'confirm').mockReturnValue(false);
      fireEvent.click(deleteButton);

      expect(confirmSpy).toHaveBeenCalledWith(
        "2 expense(s) will be moved to 'Other'. Continue?",
      );

      // Category should NOT be deleted because user cancelled
      expect(screen.getByText('Groceries')).toBeInTheDocument();

      confirmSpy.mockRestore();
    });

    it('"Other" category cannot be deleted (no delete button)', () => {
      renderManager();

      const otherItem = screen.getByText('Other').closest('li')!;
      const deleteButton = otherItem.querySelector('button');

      expect(deleteButton).toBeNull();
    });
  });
});
