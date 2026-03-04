import { render, screen, fireEvent } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import ExpenseList from '../../src/features/expenses/components/ExpenseList';
import { CurrencyProvider } from '../../src/features/currency';
import type { Expense } from '../../src/features/expenses/types/expense';

const mockExpenses: Expense[] = [
  {
    id: '1',
    amount: 25.5,
    description: 'Lunch',
    category: 'Food',
    date: '2026-03-01',
    currency: 'EUR',
    createdAt: '2026-03-01T12:00:00.000Z',
  },
  {
    id: '2',
    amount: 14.99,
    description: 'Bus ticket',
    category: 'Transport',
    date: '2026-03-02',
    currency: 'EUR',
    createdAt: '2026-03-02T08:30:00.000Z',
  },
  {
    id: '3',
    amount: 9.0,
    description: 'Coffee beans',
    category: 'Food',
    date: '2026-03-03',
    currency: 'EUR',
    createdAt: '2026-03-03T10:15:00.000Z',
  },
];

describe('ExpenseList', () => {
  it('renders a list of expenses correctly', () => {
    render(
      <CurrencyProvider>
      <MemoryRouter>
        <ExpenseList expenses={mockExpenses} onDelete={vi.fn()} />
      </MemoryRouter>
      </CurrencyProvider>,
    );

    expect(screen.getByText('Lunch')).toBeInTheDocument();
    expect(screen.getByText('€25.50')).toBeInTheDocument();
    expect(screen.getAllByText('Food')).toHaveLength(2);
    expect(screen.getByText('2026-03-01')).toBeInTheDocument();

    expect(screen.getByText('Bus ticket')).toBeInTheDocument();
    expect(screen.getByText('€14.99')).toBeInTheDocument();
    expect(screen.getByText('Transport')).toBeInTheDocument();
    expect(screen.getByText('2026-03-02')).toBeInTheDocument();

    expect(screen.getByText('Coffee beans')).toBeInTheDocument();
    expect(screen.getByText('€9.00')).toBeInTheDocument();
    expect(screen.getByText('2026-03-03')).toBeInTheDocument();
  });

  it('shows empty state message when list is empty', () => {
    render(
      <CurrencyProvider>
      <MemoryRouter>
        <ExpenseList expenses={[]} onDelete={vi.fn()} />
      </MemoryRouter>
      </CurrencyProvider>,
    );

    expect(
      screen.getByText(/no expenses yet/i),
    ).toBeInTheDocument();
    expect(
      screen.getByText(/add your first/i),
    ).toBeInTheDocument();
  });

  it('empty state includes a link to /add', () => {
    render(
      <CurrencyProvider>
      <MemoryRouter>
        <ExpenseList expenses={[]} onDelete={vi.fn()} />
      </MemoryRouter>
      </CurrencyProvider>,
    );

    const link = screen.getByRole('link', { name: /add your first/i });
    expect(link).toHaveAttribute('href', '/add');
  });

  it('displays total at top', () => {
    render(
      <CurrencyProvider>
      <MemoryRouter>
        <ExpenseList expenses={mockExpenses} onDelete={vi.fn()} />
      </MemoryRouter>
      </CurrencyProvider>,
    );

    expect(screen.getByText(/total/i)).toBeInTheDocument();
  });

  it('calculates total correctly', () => {
    render(
      <CurrencyProvider>
      <MemoryRouter>
        <ExpenseList expenses={mockExpenses} onDelete={vi.fn()} />
      </MemoryRouter>
      </CurrencyProvider>,
    );

    // 25.50 + 14.99 + 9.00 = 49.49
    expect(screen.getByText('Total: €49.49')).toBeInTheDocument();
  });

  it('has a delete button on each item', () => {
    render(
      <CurrencyProvider>
      <MemoryRouter>
        <ExpenseList expenses={mockExpenses} onDelete={vi.fn()} />
      </MemoryRouter>
      </CurrencyProvider>,
    );

    const deleteButtons = screen.getAllByRole('button', { name: /delete/i });
    expect(deleteButtons).toHaveLength(mockExpenses.length);
  });

  it('triggers confirmation dialog on delete', () => {
    const confirmSpy = vi.spyOn(window, 'confirm').mockReturnValue(false);

    render(
      <CurrencyProvider>
      <MemoryRouter>
        <ExpenseList expenses={mockExpenses} onDelete={vi.fn()} />
      </MemoryRouter>
      </CurrencyProvider>,
    );

    const deleteButtons = screen.getAllByRole('button', { name: /delete/i });
    fireEvent.click(deleteButtons[0]!);

    expect(confirmSpy).toHaveBeenCalledWith('Are you sure?');
    confirmSpy.mockRestore();
  });

  it('calls onDelete with expense id after confirming delete', () => {
    const confirmSpy = vi.spyOn(window, 'confirm').mockReturnValue(true);
    const onDelete = vi.fn();

    render(
      <CurrencyProvider>
      <MemoryRouter>
        <ExpenseList expenses={mockExpenses} onDelete={onDelete} />
      </MemoryRouter>
      </CurrencyProvider>,
    );

    const deleteButtons = screen.getAllByRole('button', { name: /delete/i });
    fireEvent.click(deleteButtons[1]!);

    expect(confirmSpy).toHaveBeenCalledWith('Are you sure?');
    expect(onDelete).toHaveBeenCalledWith('2');
    confirmSpy.mockRestore();
  });

  it('does not call onDelete when confirm is cancelled', () => {
    const confirmSpy = vi.spyOn(window, 'confirm').mockReturnValue(false);
    const onDelete = vi.fn();

    render(
      <CurrencyProvider>
      <MemoryRouter>
        <ExpenseList expenses={mockExpenses} onDelete={onDelete} />
      </MemoryRouter>
      </CurrencyProvider>,
    );

    const deleteButtons = screen.getAllByRole('button', { name: /delete/i });
    fireEvent.click(deleteButtons[0]!);

    expect(confirmSpy).toHaveBeenCalledWith('Are you sure?');
    expect(onDelete).not.toHaveBeenCalled();
    confirmSpy.mockRestore();
  });
});
