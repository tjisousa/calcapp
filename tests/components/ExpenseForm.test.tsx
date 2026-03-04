import { render, screen, fireEvent } from '@testing-library/react';
import ExpenseForm from '../../src/components/ExpenseForm';
import type { Expense } from '../../src/types/expense';

function todayISO(): string {
  const d = new Date();
  const yyyy = d.getFullYear();
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  const dd = String(d.getDate()).padStart(2, '0');
  return `${yyyy}-${mm}-${dd}`;
}

describe('ExpenseForm', () => {
  const mockOnSubmit = vi.fn<(expense: Expense) => void>();

  beforeEach(() => {
    mockOnSubmit.mockClear();
  });

  describe('rendering', () => {
    it('renders an amount number input', () => {
      render(<ExpenseForm onSubmit={mockOnSubmit} />);
      const input = screen.getByLabelText(/amount/i);
      expect(input).toBeInTheDocument();
      expect(input).toHaveAttribute('type', 'number');
    });

    it('renders a description text input', () => {
      render(<ExpenseForm onSubmit={mockOnSubmit} />);
      const input = screen.getByLabelText(/description/i);
      expect(input).toBeInTheDocument();
      expect(input).toHaveAttribute('type', 'text');
    });

    it('renders a category select dropdown', () => {
      render(<ExpenseForm onSubmit={mockOnSubmit} />);
      const select = screen.getByLabelText(/category/i);
      expect(select).toBeInTheDocument();
      expect(select.tagName).toBe('SELECT');
    });

    it('renders a date input', () => {
      render(<ExpenseForm onSubmit={mockOnSubmit} />);
      const input = screen.getByLabelText(/date/i);
      expect(input).toBeInTheDocument();
      expect(input).toHaveAttribute('type', 'date');
    });
  });

  describe('category dropdown options', () => {
    it('contains Food, Transport, Housing, Entertainment, Other', () => {
      render(<ExpenseForm onSubmit={mockOnSubmit} />);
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
      render(<ExpenseForm onSubmit={mockOnSubmit} />);
      const dateInput = screen.getByLabelText(/date/i) as HTMLInputElement;
      expect(dateInput.value).toBe(todayISO());
    });
  });

  describe('validation', () => {
    it('shows error when amount is empty and form is submitted', () => {
      render(<ExpenseForm onSubmit={mockOnSubmit} />);
      const descInput = screen.getByLabelText(/description/i);
      fireEvent.change(descInput, { target: { value: 'Coffee' } });

      const submitBtn = screen.getByRole('button', { name: /add expense/i });
      fireEvent.click(submitBtn);

      expect(screen.getByText(/amount is required/i)).toBeInTheDocument();
      expect(mockOnSubmit).not.toHaveBeenCalled();
    });

    it('shows error when description is empty and form is submitted', () => {
      render(<ExpenseForm onSubmit={mockOnSubmit} />);
      const amountInput = screen.getByLabelText(/amount/i);
      fireEvent.change(amountInput, { target: { value: '25.00' } });

      const submitBtn = screen.getByRole('button', { name: /add expense/i });
      fireEvent.click(submitBtn);

      expect(screen.getByText(/description is required/i)).toBeInTheDocument();
      expect(mockOnSubmit).not.toHaveBeenCalled();
    });

    it('shows error when amount is zero', () => {
      render(<ExpenseForm onSubmit={mockOnSubmit} />);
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
      // Stub crypto.randomUUID for deterministic id
      const uuidSpy = vi.spyOn(crypto, 'randomUUID').mockReturnValue(
        'test-uuid-1234' as ReturnType<typeof crypto.randomUUID>,
      );

      render(<ExpenseForm onSubmit={mockOnSubmit} />);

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

      const submitted = mockOnSubmit.mock.calls[0][0];
      expect(submitted.id).toBe('test-uuid-1234');
      expect(submitted.amount).toBe(42.5);
      expect(submitted.description).toBe('Groceries');
      expect(submitted.category).toBe('Food');
      expect(submitted.date).toBe('2026-03-04');
      expect(submitted.createdAt).toBeDefined();

      uuidSpy.mockRestore();
    });

    it('clears form after successful submit', () => {
      render(<ExpenseForm onSubmit={mockOnSubmit} />);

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
});
