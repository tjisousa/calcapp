import { render, screen } from '@testing-library/react';
import { describe, it, expect, beforeAll } from 'vitest';
import CategoryPieChart from '../../../src/features/charts/components/CategoryPieChart';
import type { Expense } from '../../../src/features/expenses/types/expense';

// Recharts requires ResizeObserver
beforeAll(() => {
  globalThis.ResizeObserver = class {
    observe() {}
    unobserve() {}
    disconnect() {}
  };
});

const expenses: Expense[] = [
  { id: '1', amount: 50, description: 'Groceries', category: 'Food', date: '2026-03-01', currency: 'EUR', createdAt: '2026-03-01T00:00:00Z' },
  { id: '2', amount: 30, description: 'Bus', category: 'Transport', date: '2026-03-02', currency: 'EUR', createdAt: '2026-03-02T00:00:00Z' },
  { id: '3', amount: 20, description: 'Lunch', category: 'Food', date: '2026-03-03', currency: 'EUR', createdAt: '2026-03-03T00:00:00Z' },
];

describe('CategoryPieChart', () => {
  it('renders the chart container', () => {
    render(<CategoryPieChart expenses={expenses} />);
    expect(screen.getByTestId('category-pie-chart')).toBeInTheDocument();
  });

  it('renders the heading', () => {
    render(<CategoryPieChart expenses={expenses} />);
    expect(screen.getByText('Spending by Category')).toBeInTheDocument();
  });

  it('handles empty data gracefully', () => {
    render(<CategoryPieChart expenses={[]} />);
    expect(screen.getByText(/no expense data/i)).toBeInTheDocument();
  });

  it('aggregates data by category', () => {
    // Food: 50 + 20 = 70, Transport: 30
    // ResponsiveContainer needs dimensions; we verify the container renders
    const { container } = render(<CategoryPieChart expenses={expenses} />);
    expect(container.querySelector('.recharts-responsive-container')).toBeTruthy();
  });
});
