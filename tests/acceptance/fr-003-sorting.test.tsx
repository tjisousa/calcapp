import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router';
import ExpenseList from '../../src/features/expenses/components/ExpenseList';
import { CurrencyProvider } from '../../src/features/currency';
import type { Expense } from '../../src/features/expenses/types/expense';

const mockExpenses: Expense[] = [
  {
    id: '1',
    amount: 50.0,
    description: 'Groceries',
    category: 'Food',
    date: '2026-02-15',
    currency: 'EUR',
    createdAt: '2026-02-15T10:00:00.000Z',
  },
  {
    id: '2',
    amount: 12.5,
    description: 'Metro pass',
    category: 'Transport',
    date: '2026-03-01',
    currency: 'EUR',
    createdAt: '2026-03-01T08:00:00.000Z',
  },
  {
    id: '3',
    amount: 120.0,
    description: 'Concert tickets',
    category: 'Entertainment',
    date: '2026-01-20',
    currency: 'EUR',
    createdAt: '2026-01-20T14:00:00.000Z',
  },
];

function getExpenseDescriptions(): string[] {
  const items = screen.getAllByRole('listitem');
  return items.map((item) => {
    // Each list item contains description, amount, category, date
    // We extract the description text
    const desc = within(item).getByText(
      /Groceries|Metro pass|Concert tickets/,
    );
    return desc.textContent!;
  });
}

describe('FR-003: Sorting', () => {
  it('has sort controls for date, amount, and category', () => {
    render(
      <CurrencyProvider><MemoryRouter>
        <ExpenseList expenses={mockExpenses} onDelete={vi.fn()} />
      </MemoryRouter></CurrencyProvider>,
    );

    expect(
      screen.getByRole('button', { name: /date/i }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole('button', { name: /amount/i }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole('button', { name: /category/i }),
    ).toBeInTheDocument();
  });

  it('defaults to sorting by date descending (newest first)', () => {
    render(
      <CurrencyProvider><MemoryRouter>
        <ExpenseList expenses={mockExpenses} onDelete={vi.fn()} />
      </MemoryRouter></CurrencyProvider>,
    );

    const descriptions = getExpenseDescriptions();
    // Dates: Metro pass 2026-03-01, Groceries 2026-02-15, Concert tickets 2026-01-20
    expect(descriptions).toEqual([
      'Metro pass',
      'Groceries',
      'Concert tickets',
    ]);
  });

  it('sorts by date ascending when clicking the Date button', async () => {
    const user = userEvent.setup();
    render(
      <CurrencyProvider><MemoryRouter>
        <ExpenseList expenses={mockExpenses} onDelete={vi.fn()} />
      </MemoryRouter></CurrencyProvider>,
    );

    const dateButton = screen.getByRole('button', { name: /date/i });
    // Default is date desc, clicking toggles to asc
    await user.click(dateButton);

    const descriptions = getExpenseDescriptions();
    // Oldest first: Concert tickets 2026-01-20, Groceries 2026-02-15, Metro pass 2026-03-01
    expect(descriptions).toEqual([
      'Concert tickets',
      'Groceries',
      'Metro pass',
    ]);
  });

  it('sorts by date descending when clicking Date button twice', async () => {
    const user = userEvent.setup();
    render(
      <CurrencyProvider><MemoryRouter>
        <ExpenseList expenses={mockExpenses} onDelete={vi.fn()} />
      </MemoryRouter></CurrencyProvider>,
    );

    const dateButton = screen.getByRole('button', { name: /date/i });
    await user.click(dateButton); // asc
    await user.click(dateButton); // desc

    const descriptions = getExpenseDescriptions();
    expect(descriptions).toEqual([
      'Metro pass',
      'Groceries',
      'Concert tickets',
    ]);
  });

  it('sorts by amount ascending when clicking Amount button', async () => {
    const user = userEvent.setup();
    render(
      <CurrencyProvider><MemoryRouter>
        <ExpenseList expenses={mockExpenses} onDelete={vi.fn()} />
      </MemoryRouter></CurrencyProvider>,
    );

    const amountButton = screen.getByRole('button', { name: /amount/i });
    await user.click(amountButton);

    const descriptions = getExpenseDescriptions();
    // 12.50, 50.00, 120.00
    expect(descriptions).toEqual([
      'Metro pass',
      'Groceries',
      'Concert tickets',
    ]);
  });

  it('sorts by amount descending when clicking Amount button twice', async () => {
    const user = userEvent.setup();
    render(
      <CurrencyProvider><MemoryRouter>
        <ExpenseList expenses={mockExpenses} onDelete={vi.fn()} />
      </MemoryRouter></CurrencyProvider>,
    );

    const amountButton = screen.getByRole('button', { name: /amount/i });
    await user.click(amountButton); // asc
    await user.click(amountButton); // desc

    const descriptions = getExpenseDescriptions();
    // 120.00, 50.00, 12.50
    expect(descriptions).toEqual([
      'Concert tickets',
      'Groceries',
      'Metro pass',
    ]);
  });

  it('sorts by category ascending when clicking Category button', async () => {
    const user = userEvent.setup();
    render(
      <CurrencyProvider><MemoryRouter>
        <ExpenseList expenses={mockExpenses} onDelete={vi.fn()} />
      </MemoryRouter></CurrencyProvider>,
    );

    const categoryButton = screen.getByRole('button', {
      name: /category/i,
    });
    await user.click(categoryButton);

    const descriptions = getExpenseDescriptions();
    // Entertainment, Food, Transport
    expect(descriptions).toEqual([
      'Concert tickets',
      'Groceries',
      'Metro pass',
    ]);
  });

  it('sorts by category descending when clicking Category button twice', async () => {
    const user = userEvent.setup();
    render(
      <CurrencyProvider><MemoryRouter>
        <ExpenseList expenses={mockExpenses} onDelete={vi.fn()} />
      </MemoryRouter></CurrencyProvider>,
    );

    const categoryButton = screen.getByRole('button', {
      name: /category/i,
    });
    await user.click(categoryButton); // asc
    await user.click(categoryButton); // desc

    const descriptions = getExpenseDescriptions();
    // Transport, Food, Entertainment
    expect(descriptions).toEqual([
      'Metro pass',
      'Groceries',
      'Concert tickets',
    ]);
  });
});
