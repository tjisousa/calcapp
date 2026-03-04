import { render, screen } from '@testing-library/react';
import MonthlySummary from '../../src/features/expenses/components/MonthlySummary';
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
    date: '2026-03-15',
    currency: 'EUR',
    createdAt: '2026-03-15T08:30:00.000Z',
  },
  {
    id: '3',
    amount: 9.0,
    description: 'Coffee beans',
    category: 'Food',
    date: '2026-03-20',
    currency: 'EUR',
    createdAt: '2026-03-20T10:15:00.000Z',
  },
  {
    id: '4',
    amount: 100.0,
    description: 'Rent',
    category: 'Housing',
    date: '2026-02-01',
    currency: 'EUR',
    createdAt: '2026-02-01T09:00:00.000Z',
  },
  {
    id: '5',
    amount: 50.0,
    description: 'Groceries',
    category: 'Food',
    date: '2026-02-10',
    currency: 'EUR',
    createdAt: '2026-02-10T11:00:00.000Z',
  },
  {
    id: '6',
    amount: 200.0,
    description: 'Flight ticket',
    category: 'Transport',
    date: '2026-01-05',
    currency: 'EUR',
    createdAt: '2026-01-05T14:00:00.000Z',
  },
];

describe('FR-005: Monthly Summary', () => {
  it('groups expenses by month (YYYY-MM)', () => {
    render(<MonthlySummary expenses={mockExpenses} />);

    // March 2026 has 3 expenses
    expect(screen.getByText(/March 2026/)).toBeInTheDocument();
    // February 2026 has 2 expenses
    expect(screen.getByText(/February 2026/)).toBeInTheDocument();
    // January 2026 has 1 expense
    expect(screen.getByText(/January 2026/)).toBeInTheDocument();
  });

  it('shows total per month', () => {
    render(<MonthlySummary expenses={mockExpenses} />);

    // Totals appear in summary elements alongside month names
    // March: 25.50 + 14.99 + 9.00 = 49.49
    expect(screen.getByText(/March 2026.*49\.49/)).toBeInTheDocument();
    // February: 100.00 + 50.00 = 150.00
    expect(screen.getByText(/February 2026.*150\.00/)).toBeInTheDocument();
    // January: 200.00
    expect(screen.getByText(/January 2026.*200\.00/)).toBeInTheDocument();
  });

  it('displays months in reverse chronological order (newest first)', () => {
    render(<MonthlySummary expenses={mockExpenses} />);

    const summaries = screen.getAllByRole('group');
    const summaryTexts = summaries.map((s) => s.textContent);

    const marchIndex = summaryTexts.findIndex((t) => t?.includes('March 2026'));
    const febIndex = summaryTexts.findIndex((t) => t?.includes('February 2026'));
    const janIndex = summaryTexts.findIndex((t) => t?.includes('January 2026'));

    expect(marchIndex).toBeLessThan(febIndex);
    expect(febIndex).toBeLessThan(janIndex);
  });

  it('uses collapsible sections with <details>/<summary>', () => {
    const { container } = render(<MonthlySummary expenses={mockExpenses} />);

    const detailsElements = container.querySelectorAll('details');
    expect(detailsElements).toHaveLength(3);

    const summaryElements = container.querySelectorAll('summary');
    expect(summaryElements).toHaveLength(3);
  });

  it('shows expense count per month in format "Month Year (N expenses) - total"', () => {
    render(<MonthlySummary expenses={mockExpenses} />);

    expect(screen.getByText(/March 2026 \(3 expenses\)/)).toBeInTheDocument();
    expect(screen.getByText(/February 2026 \(2 expenses\)/)).toBeInTheDocument();
    expect(screen.getByText(/January 2026 \(1 expense\)/)).toBeInTheDocument();
  });

  it('opens the most recent month by default', () => {
    const { container } = render(<MonthlySummary expenses={mockExpenses} />);

    const detailsElements = container.querySelectorAll('details');
    // First details (newest month) should be open
    expect(detailsElements[0]).toHaveAttribute('open');
  });
});
