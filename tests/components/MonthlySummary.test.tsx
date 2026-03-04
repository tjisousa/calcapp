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
    date: '2026-02-15',
    currency: 'EUR',
    createdAt: '2026-02-15T08:30:00.000Z',
  },
];

describe('MonthlySummary', () => {
  it('renders month sections', () => {
    render(<MonthlySummary expenses={mockExpenses} />);

    expect(screen.getByText(/March 2026/)).toBeInTheDocument();
    expect(screen.getByText(/February 2026/)).toBeInTheDocument();
  });

  it('each section shows month name, expense count, and total', () => {
    render(<MonthlySummary expenses={mockExpenses} />);

    // March: 1 expense, total 25.50 (check summary text includes all parts)
    expect(screen.getByText(/March 2026 \(1 expense\).*25\.50/)).toBeInTheDocument();

    // February: 1 expense, total 14.99
    expect(screen.getByText(/February 2026 \(1 expense\).*14\.99/)).toBeInTheDocument();
  });

  it('renders empty state when no expenses', () => {
    const { container } = render(<MonthlySummary expenses={[]} />);

    // Component returns null for empty expenses
    expect(container.innerHTML).toBe('');
    expect(screen.queryByText(/Monthly Summary/)).not.toBeInTheDocument();
  });

  it('renders the heading "Monthly Summary"', () => {
    render(<MonthlySummary expenses={mockExpenses} />);

    expect(screen.getByRole('heading', { name: /monthly summary/i })).toBeInTheDocument();
  });

  it('lists individual expenses inside each month section', () => {
    render(<MonthlySummary expenses={mockExpenses} />);

    expect(screen.getByText(/Lunch/)).toBeInTheDocument();
    expect(screen.getByText(/Bus ticket/)).toBeInTheDocument();
  });
});
