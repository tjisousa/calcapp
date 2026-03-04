import { render, screen } from '@testing-library/react';
import { describe, it, expect, beforeAll } from 'vitest';
import MonthlyBarChart from '../../../src/features/charts/components/MonthlyBarChart';
import type { Expense } from '../../../src/features/expenses/types/expense';

beforeAll(() => {
  globalThis.ResizeObserver = class {
    observe() {}
    unobserve() {}
    disconnect() {}
  };
});

const expenses: Expense[] = [
  { id: '1', amount: 50, description: 'Groceries', category: 'Food', date: '2026-03-01', currency: 'EUR', createdAt: '2026-03-01T00:00:00Z' },
  { id: '2', amount: 100, description: 'Rent', category: 'Housing', date: '2026-02-01', currency: 'EUR', createdAt: '2026-02-01T00:00:00Z' },
  { id: '3', amount: 30, description: 'Bus', category: 'Transport', date: '2026-03-02', currency: 'EUR', createdAt: '2026-03-02T00:00:00Z' },
];

describe('MonthlyBarChart', () => {
  it('renders the chart container', () => {
    render(<MonthlyBarChart expenses={expenses} />);
    expect(screen.getByTestId('monthly-bar-chart')).toBeInTheDocument();
  });

  it('renders the heading', () => {
    render(<MonthlyBarChart expenses={expenses} />);
    expect(screen.getByText('Monthly Spending')).toBeInTheDocument();
  });

  it('handles empty data gracefully', () => {
    render(<MonthlyBarChart expenses={[]} />);
    expect(screen.getByText(/no expense data/i)).toBeInTheDocument();
  });

  it('renders chart with data', () => {
    const { container } = render(<MonthlyBarChart expenses={expenses} />);
    expect(container.querySelector('.recharts-responsive-container')).toBeTruthy();
  });
});
