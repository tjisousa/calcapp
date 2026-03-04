import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router';
import ExpenseList from '../../src/features/expenses/components/ExpenseList';
import { CurrencyProvider } from '../../src/features/currency';
import type { Expense } from '../../src/features/expenses/types/expense';

const mockExpenses: Expense[] = [
  {
    id: '1',
    amount: 25.5,
    description: 'Lunch at cafe',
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

describe('FR-004: Search/Filter', () => {
  it('has a search input', () => {
    render(
      <CurrencyProvider><MemoryRouter>
        <ExpenseList expenses={mockExpenses} onDelete={vi.fn()} />
      </MemoryRouter></CurrencyProvider>,
    );

    expect(
      screen.getByPlaceholderText(/search expenses/i),
    ).toBeInTheDocument();
  });

  it('filters expenses by description (case-insensitive)', async () => {
    const user = userEvent.setup();
    render(
      <CurrencyProvider><MemoryRouter>
        <ExpenseList expenses={mockExpenses} onDelete={vi.fn()} />
      </MemoryRouter></CurrencyProvider>,
    );

    const searchInput = screen.getByPlaceholderText(/search expenses/i);
    await user.type(searchInput, 'coffee');

    expect(screen.getByText('Coffee beans')).toBeInTheDocument();
    expect(screen.queryByText('Lunch at cafe')).not.toBeInTheDocument();
    expect(screen.queryByText('Bus ticket')).not.toBeInTheDocument();
  });

  it('shows all expenses when search is empty', () => {
    render(
      <CurrencyProvider><MemoryRouter>
        <ExpenseList expenses={mockExpenses} onDelete={vi.fn()} />
      </MemoryRouter></CurrencyProvider>,
    );

    expect(screen.getByText('Lunch at cafe')).toBeInTheDocument();
    expect(screen.getByText('Bus ticket')).toBeInTheDocument();
    expect(screen.getByText('Coffee beans')).toBeInTheDocument();
  });

  it('shows "No expenses match your search" when no results', async () => {
    const user = userEvent.setup();
    render(
      <CurrencyProvider><MemoryRouter>
        <ExpenseList expenses={mockExpenses} onDelete={vi.fn()} />
      </MemoryRouter></CurrencyProvider>,
    );

    const searchInput = screen.getByPlaceholderText(/search expenses/i);
    await user.type(searchInput, 'nonexistent');

    expect(
      screen.getByText(/no expenses match your search/i),
    ).toBeInTheDocument();
  });

  it('updates total to reflect filtered results', async () => {
    const user = userEvent.setup();
    render(
      <CurrencyProvider><MemoryRouter>
        <ExpenseList expenses={mockExpenses} onDelete={vi.fn()} />
      </MemoryRouter></CurrencyProvider>,
    );

    const searchInput = screen.getByPlaceholderText(/search expenses/i);
    await user.type(searchInput, 'coffee');

    // Only Coffee beans (9.00) should be in total
    expect(screen.getByText('Total: \u20AC9.00')).toBeInTheDocument();
  });

  it('clear button clears search and shows all expenses', async () => {
    const user = userEvent.setup();
    render(
      <CurrencyProvider><MemoryRouter>
        <ExpenseList expenses={mockExpenses} onDelete={vi.fn()} />
      </MemoryRouter></CurrencyProvider>,
    );

    const searchInput = screen.getByPlaceholderText(/search expenses/i);
    await user.type(searchInput, 'coffee');

    // Only Coffee beans visible
    expect(screen.queryByText('Lunch at cafe')).not.toBeInTheDocument();

    // Click clear button
    const clearButton = screen.getByRole('button', { name: /clear/i });
    await user.click(clearButton);

    // All expenses visible again
    expect(screen.getByText('Lunch at cafe')).toBeInTheDocument();
    expect(screen.getByText('Bus ticket')).toBeInTheDocument();
    expect(screen.getByText('Coffee beans')).toBeInTheDocument();

    // Search input should be empty
    expect(searchInput).toHaveValue('');
  });
});
