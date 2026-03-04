import { render, screen, fireEvent } from '@testing-library/react';
import { describe, it, expect, beforeEach } from 'vitest';
import { BudgetProvider } from '../../../src/features/budget';
import BudgetSettings from '../../../src/features/budget/components/BudgetSettings';

function renderSettings() {
  return render(
    <BudgetProvider>
      <BudgetSettings />
    </BudgetProvider>
  );
}

describe('BudgetSettings', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('renders a row for each category', () => {
    renderSettings();
    expect(screen.getByLabelText(/budget for food/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/budget for transport/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/budget for housing/i)).toBeInTheDocument();
  });

  it('renders a month selector', () => {
    renderSettings();
    expect(screen.getByLabelText(/month/i)).toBeInTheDocument();
  });

  it('saves a budget when clicking Save', () => {
    vi.useFakeTimers();
    renderSettings();
    const foodInput = screen.getByLabelText(/budget for food/i);
    fireEvent.change(foodInput, { target: { value: '200' } });

    const saveButtons = screen.getAllByRole('button', { name: /save/i });
    fireEvent.click(saveButtons[0]!);

    // Debounced write — advance timers
    vi.advanceTimersByTime(300);

    // Verify it persisted
    const stored = JSON.parse(localStorage.getItem('calcapp-data')!);
    expect(stored.budgets).toHaveLength(1);
    expect(stored.budgets[0].category).toBe('Food');
    expect(stored.budgets[0].limit).toBe(200);
    vi.useRealTimers();
  });
});
