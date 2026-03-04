import { render, screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router';
import ExpenseItem from '../../src/features/expenses/components/ExpenseItem';
import { ExpenseProvider } from '../../src/features/expenses';
import { CurrencyProvider } from '../../src/features/currency';
import EditExpense from '../../src/pages/EditExpense';
import type { Expense } from '../../src/features/expenses/types/expense';

const STORAGE_KEY = 'calcapp-data';

const testExpense: Expense = {
  id: '1',
  amount: 25.5,
  description: 'Lunch at cafe',
  category: 'Food',
  date: '2026-03-01',
  currency: 'EUR',
  createdAt: '2026-03-01T12:00:00.000Z',
};

function seedStorage(expenses: Expense[]) {
  localStorage.setItem(
    STORAGE_KEY,
    JSON.stringify({ version: 2, expenses, categories: ['Food', 'Transport', 'Housing', 'Entertainment', 'Other'] }),
  );
}

describe('FR-001: Edit Expense', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  describe('ExpenseItem edit link', () => {
    it('renders an Edit link pointing to /edit/:id', () => {
      render(
        <MemoryRouter>
          <ExpenseItem expense={testExpense} onDelete={vi.fn()} />
        </MemoryRouter>,
      );

      const editLink = screen.getByRole('link', { name: /edit/i });
      expect(editLink).toBeInTheDocument();
      expect(editLink).toHaveAttribute('href', '/edit/1');
    });
  });

  describe('EditExpense page', () => {
    it('shows "Expense not found" for an unknown id', () => {
      seedStorage([testExpense]);

      render(
        <MemoryRouter initialEntries={['/edit/unknown-id']}>
          <CurrencyProvider>
            <ExpenseProvider>
              <Routes>
                <Route path="edit/:id" element={<EditExpense />} />
              </Routes>
            </ExpenseProvider>
          </CurrencyProvider>
        </MemoryRouter>,
      );

      expect(screen.getByText(/expense not found/i)).toBeInTheDocument();
    });

    it('pre-fills the form with existing expense data', () => {
      seedStorage([testExpense]);

      render(
        <MemoryRouter initialEntries={['/edit/1']}>
          <CurrencyProvider>
            <ExpenseProvider>
              <Routes>
                <Route path="edit/:id" element={<EditExpense />} />
              </Routes>
            </ExpenseProvider>
          </CurrencyProvider>
        </MemoryRouter>,
      );

      expect(screen.getByLabelText(/amount/i)).toHaveValue(25.5);
      expect(screen.getByLabelText(/description/i)).toHaveValue('Lunch at cafe');
      expect(screen.getByLabelText(/category/i)).toHaveValue('Food');
      expect(screen.getByLabelText(/date/i)).toHaveValue('2026-03-01');
    });

    it('shows "Save Changes" button text (not "Add Expense")', () => {
      seedStorage([testExpense]);

      render(
        <MemoryRouter initialEntries={['/edit/1']}>
          <CurrencyProvider>
            <ExpenseProvider>
              <Routes>
                <Route path="edit/:id" element={<EditExpense />} />
              </Routes>
            </ExpenseProvider>
          </CurrencyProvider>
        </MemoryRouter>,
      );

      expect(screen.getByRole('button', { name: /save changes/i })).toBeInTheDocument();
      expect(screen.queryByRole('button', { name: /add expense/i })).not.toBeInTheDocument();
    });

    it('displays the page heading "Edit Expense"', () => {
      seedStorage([testExpense]);

      render(
        <MemoryRouter initialEntries={['/edit/1']}>
          <CurrencyProvider>
            <ExpenseProvider>
              <Routes>
                <Route path="edit/:id" element={<EditExpense />} />
              </Routes>
            </ExpenseProvider>
          </CurrencyProvider>
        </MemoryRouter>,
      );

      expect(screen.getByRole('heading', { name: /edit expense/i })).toBeInTheDocument();
    });
  });
});
