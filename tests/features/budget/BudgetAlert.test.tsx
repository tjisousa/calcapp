import { render, screen } from '@testing-library/react';
import { describe, it, expect } from 'vitest';
import BudgetAlert from '../../../src/features/budget/components/BudgetAlert';
import type { Expense, BudgetLimit } from '../../../src/features/expenses/types/expense';

const month = '2026-03';

const expenses: Expense[] = [
  { id: '1', amount: 85, description: 'Groceries', category: 'Food', date: '2026-03-01', currency: 'EUR', createdAt: '2026-03-01T00:00:00Z' },
  { id: '2', amount: 50, description: 'Metro', category: 'Transport', date: '2026-03-02', currency: 'EUR', createdAt: '2026-03-02T00:00:00Z' },
  { id: '3', amount: 20, description: 'Snack', category: 'Food', date: '2026-03-03', currency: 'EUR', createdAt: '2026-03-03T00:00:00Z' },
];

describe('BudgetAlert', () => {
  it('shows yellow warning when budget is 80%+ used', () => {
    // Food: spent 105, limit 130 → 80.7%
    const budgets: BudgetLimit[] = [{ category: 'Food', month, limit: 130 }];
    render(<BudgetAlert expenses={expenses} budgets={budgets} month={month} />);

    expect(screen.getByText(/budget warning: food/i)).toBeInTheDocument();
  });

  it('shows red alert when budget is 100%+ exceeded', () => {
    // Food: spent 105, limit 100 → 105%
    const budgets: BudgetLimit[] = [{ category: 'Food', month, limit: 100 }];
    render(<BudgetAlert expenses={expenses} budgets={budgets} month={month} />);

    expect(screen.getByText(/budget exceeded: food/i)).toBeInTheDocument();
  });

  it('shows warning (not exceeded) when exactly at 100%', () => {
    // Food: spent 105, limit 105 → exactly 100%
    const budgets: BudgetLimit[] = [{ category: 'Food', month, limit: 105 }];
    render(<BudgetAlert expenses={expenses} budgets={budgets} month={month} />);

    expect(screen.getByText(/budget warning: food/i)).toBeInTheDocument();
    expect(screen.queryByText(/budget exceeded/i)).not.toBeInTheDocument();
  });

  it('does not show alert when under 80%', () => {
    // Food: spent 105, limit 200 → 52.5%
    const budgets: BudgetLimit[] = [{ category: 'Food', month, limit: 200 }];
    const { container } = render(<BudgetAlert expenses={expenses} budgets={budgets} month={month} />);

    expect(container.innerHTML).toBe('');
  });

  it('shows progress bar with correct percentage', () => {
    const budgets: BudgetLimit[] = [{ category: 'Food', month, limit: 100 }];
    render(<BudgetAlert expenses={expenses} budgets={budgets} month={month} />);

    const progressBar = screen.getByRole('progressbar');
    expect(progressBar).toHaveAttribute('aria-valuenow', '105');
  });

  it('uses aria-live for screen reader announcements', () => {
    const budgets: BudgetLimit[] = [{ category: 'Food', month, limit: 100 }];
    const { container } = render(<BudgetAlert expenses={expenses} budgets={budgets} month={month} />);

    expect(container.querySelector('[aria-live="polite"]')).not.toBeNull();
  });
});
