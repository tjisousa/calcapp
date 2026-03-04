import { render, screen, fireEvent } from '@testing-library/react';
import ExpenseForm from '../../src/features/expenses/components/ExpenseForm';
import { CurrencyProvider } from '../../src/features/currency';
import type { Expense } from '../../src/features/expenses/types/expense';

function todayISO(): string {
  const d = new Date();
  const yyyy = d.getFullYear();
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  const dd = String(d.getDate()).padStart(2, '0');
  return `${yyyy}-${mm}-${dd}`;
}

function renderForm(props: { onSubmit: (e: Expense) => void; initialExpense?: Expense; categories?: string[] }) {
  return render(
    <CurrencyProvider>
      <ExpenseForm {...props} />
    </CurrencyProvider>
  );
}

describe('ExpenseForm', () => {
  const mockOnSubmit = vi.fn<(expense: Expense) => void>();

  beforeEach(() => {
    mockOnSubmit.mockClear();
  });

  describe('rendering', () => {
    it('renders an amount number input', () => {
      renderForm({ onSubmit: mockOnSubmit });
      const input = screen.getByLabelText(/amount/i);
      expect(input).toBeInTheDocument();
      expect(input).toHaveAttribute('type', 'number');
    });

    it('renders a description text input', () => {
      renderForm({ onSubmit: mockOnSubmit });
      const input = screen.getByLabelText(/description/i);
      expect(input).toBeInTheDocument();
      expect(input).toHaveAttribute('type', 'text');
    });

    it('renders a category select dropdown', () => {
      renderForm({ onSubmit: mockOnSubmit });
      const select = screen.getByLabelText(/category/i);
      expect(select).toBeInTheDocument();
      expect(select.tagName).toBe('SELECT');
    });

    it('renders a date input', () => {
      renderForm({ onSubmit: mockOnSubmit });
      const input = screen.getByLabelText(/date/i);
      expect(input).toBeInTheDocument();
      expect(input).toHaveAttribute('type', 'date');
    });
  });

  describe('category dropdown options', () => {
    it('contains Food, Transport, Housing, Entertainment, Other', () => {
      renderForm({ onSubmit: mockOnSubmit });
      const select = screen.getByLabelText(/category/i);
      const options = Array.from(select.querySelectorAll('option'));
      const values = options.map((o) => o.textContent);

      expect(values).toContain('Food');
      expect(values).toContain('Transport');
      expect(values).toContain('Housing');
      expect(values).toContain('Entertainment');
      expect(values).toContain('Other');
    });
  });

  describe('date default value', () => {
    it('defaults to today', () => {
      renderForm({ onSubmit: mockOnSubmit });
      const dateInput = screen.getByLabelText(/date/i) as HTMLInputElement;
      expect(dateInput.value).toBe(todayISO());
    });
  });

  describe('validation', () => {
    it('shows error when amount is empty and form is submitted', () => {
      renderForm({ onSubmit: mockOnSubmit });
      const descInput = screen.getByLabelText(/description/i);
      fireEvent.change(descInput, { target: { value: 'Coffee' } });

      const submitBtn = screen.getByRole('button', { name: /add expense/i });
      fireEvent.click(submitBtn);

      expect(screen.getByText(/amount is required/i)).toBeInTheDocument();
      expect(mockOnSubmit).not.toHaveBeenCalled();
    });

    it('shows error when description is empty and form is submitted', () => {
      renderForm({ onSubmit: mockOnSubmit });
      const amountInput = screen.getByLabelText(/amount/i);
      fireEvent.change(amountInput, { target: { value: '25.00' } });

      const submitBtn = screen.getByRole('button', { name: /add expense/i });
      fireEvent.click(submitBtn);

      expect(screen.getByText(/description is required/i)).toBeInTheDocument();
      expect(mockOnSubmit).not.toHaveBeenCalled();
    });

    it('shows error when amount is zero', () => {
      renderForm({ onSubmit: mockOnSubmit });
      const amountInput = screen.getByLabelText(/amount/i);
      const descInput = screen.getByLabelText(/description/i);

      fireEvent.change(amountInput, { target: { value: '0' } });
      fireEvent.change(descInput, { target: { value: 'Free item' } });

      const submitBtn = screen.getByRole('button', { name: /add expense/i });
      fireEvent.click(submitBtn);

      expect(screen.getByText(/amount is required/i)).toBeInTheDocument();
      expect(mockOnSubmit).not.toHaveBeenCalled();
    });
  });

  describe('successful submission', () => {
    it('calls onSubmit with correct expense data', () => {
      const uuidSpy = vi.spyOn(crypto, 'randomUUID').mockReturnValue(
        'test-uuid-1234' as ReturnType<typeof crypto.randomUUID>,
      );

      renderForm({ onSubmit: mockOnSubmit });

      fireEvent.change(screen.getByLabelText(/amount/i), {
        target: { value: '42.50' },
      });
      fireEvent.change(screen.getByLabelText(/description/i), {
        target: { value: 'Groceries' },
      });
      fireEvent.change(screen.getByLabelText(/category/i), {
        target: { value: 'Food' },
      });
      fireEvent.change(screen.getByLabelText(/date/i), {
        target: { value: '2026-03-04' },
      });

      const submitBtn = screen.getByRole('button', { name: /add expense/i });
      fireEvent.click(submitBtn);

      expect(mockOnSubmit).toHaveBeenCalledTimes(1);

      const submitted = mockOnSubmit.mock.calls[0]![0];
      expect(submitted.id).toBe('test-uuid-1234');
      expect(submitted.amount).toBe(42.5);
      expect(submitted.description).toBe('Groceries');
      expect(submitted.category).toBe('Food');
      expect(submitted.date).toBe('2026-03-04');
      expect(submitted.currency).toBe('EUR');
      expect(submitted.createdAt).toBeDefined();

      uuidSpy.mockRestore();
    });

    it('clears form after successful submit', () => {
      renderForm({ onSubmit: mockOnSubmit });

      fireEvent.change(screen.getByLabelText(/amount/i), {
        target: { value: '10' },
      });
      fireEvent.change(screen.getByLabelText(/description/i), {
        target: { value: 'Snack' },
      });
      fireEvent.change(screen.getByLabelText(/category/i), {
        target: { value: 'Food' },
      });

      const submitBtn = screen.getByRole('button', { name: /add expense/i });
      fireEvent.click(submitBtn);

      const amountInput = screen.getByLabelText(/amount/i) as HTMLInputElement;
      const descInput = screen.getByLabelText(
        /description/i,
      ) as HTMLInputElement;
      const categorySelect = screen.getByLabelText(
        /category/i,
      ) as HTMLSelectElement;
      const dateInput = screen.getByLabelText(/date/i) as HTMLInputElement;

      expect(amountInput.value).toBe('');
      expect(descInput.value).toBe('');
      expect(categorySelect.value).toBe('Food');
      expect(dateInput.value).toBe(todayISO());
    });
  });

  describe('edit mode', () => {
    const existingExpense: Expense = {
      id: 'existing-id-999',
      amount: 75.25,
      description: 'Monthly gym',
      category: 'Entertainment',
      date: '2026-02-15',
      currency: 'EUR',
      createdAt: '2026-02-15T09:00:00.000Z',
    };

    it('pre-fills form with initialExpense data', () => {
      renderForm({ onSubmit: mockOnSubmit, initialExpense: existingExpense });

      expect(screen.getByLabelText(/amount/i)).toHaveValue(75.25);
      expect(screen.getByLabelText(/description/i)).toHaveValue('Monthly gym');
      expect(screen.getByLabelText(/category/i)).toHaveValue('Entertainment');
      expect(screen.getByLabelText(/date/i)).toHaveValue('2026-02-15');
    });

    it('submits with same id and createdAt when editing', () => {
      renderForm({ onSubmit: mockOnSubmit, initialExpense: existingExpense });

      fireEvent.change(screen.getByLabelText(/description/i), {
        target: { value: 'Updated gym membership' },
      });

      const submitBtn = screen.getByRole('button', { name: /save changes/i });
      fireEvent.click(submitBtn);

      expect(mockOnSubmit).toHaveBeenCalledTimes(1);

      const submitted = mockOnSubmit.mock.calls[0]![0];
      expect(submitted.id).toBe('existing-id-999');
      expect(submitted.createdAt).toBe('2026-02-15T09:00:00.000Z');
      expect(submitted.description).toBe('Updated gym membership');
      expect(submitted.amount).toBe(75.25);
    });

    it('shows "Save Changes" button text when editing', () => {
      renderForm({ onSubmit: mockOnSubmit, initialExpense: existingExpense });

      expect(
        screen.getByRole('button', { name: /save changes/i }),
      ).toBeInTheDocument();
      expect(
        screen.queryByRole('button', { name: /add expense/i }),
      ).not.toBeInTheDocument();
    });

    it('pre-fills recurring fields when editing a recurring expense', () => {
      const recurringExpense: Expense = {
        ...existingExpense,
        recurring: {
          frequency: 'weekly',
          startDate: '2026-02-15',
          endDate: '2026-06-15',
          isGenerated: false,
        },
      };
      renderForm({ onSubmit: mockOnSubmit, initialExpense: recurringExpense });

      const checkbox = screen.getByLabelText(/make recurring/i) as HTMLInputElement;
      expect(checkbox.checked).toBe(true);
      expect(screen.getByLabelText(/frequency/i)).toHaveValue('weekly');
      expect(screen.getByLabelText(/end date/i)).toHaveValue('2026-06-15');
    });

    it('uses custom categories when provided', () => {
      const customCategories = ['Gym', 'Books', 'Misc'];
      renderForm({
        onSubmit: mockOnSubmit,
        initialExpense: { ...existingExpense, category: 'Gym' },
        categories: customCategories,
      });

      const select = screen.getByLabelText(/category/i);
      const options = Array.from(select.querySelectorAll('option'));
      const values = options.map((o) => o.textContent);

      expect(values).toEqual(['Gym', 'Books', 'Misc']);
    });
  });

  describe('recurring toggle', () => {
    it('does not show recurring options by default', () => {
      renderForm({ onSubmit: mockOnSubmit });
      expect(screen.queryByLabelText(/frequency/i)).not.toBeInTheDocument();
    });

    it('shows recurring options when checkbox is checked', () => {
      renderForm({ onSubmit: mockOnSubmit });
      fireEvent.click(screen.getByLabelText(/make recurring/i));
      expect(screen.getByLabelText(/frequency/i)).toBeInTheDocument();
      expect(screen.getByLabelText(/end date/i)).toBeInTheDocument();
    });

    it('includes recurring config in submitted expense', () => {
      renderForm({ onSubmit: mockOnSubmit });

      fireEvent.change(screen.getByLabelText(/amount/i), { target: { value: '100' } });
      fireEvent.change(screen.getByLabelText(/description/i), { target: { value: 'Gym' } });
      fireEvent.click(screen.getByLabelText(/make recurring/i));
      fireEvent.change(screen.getByLabelText(/frequency/i), { target: { value: 'weekly' } });

      fireEvent.click(screen.getByRole('button', { name: /add expense/i }));

      const submitted = mockOnSubmit.mock.calls[0]![0];
      expect(submitted.recurring).toBeDefined();
      expect(submitted.recurring!.frequency).toBe('weekly');
      expect(submitted.recurring!.isGenerated).toBe(false);
    });
  });
});
