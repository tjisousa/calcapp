import { describe, it, expect } from 'vitest';
import { budgetReducer, type BudgetState, type BudgetAction } from '../../../src/features/budget/context/budgetReducer';

describe('budgetReducer', () => {
  const initialState: BudgetState = {
    budgets: [{ category: 'Food', month: '2026-03', limit: 200 }],
  };

  it('SET_BUDGET adds a new budget', () => {
    const action: BudgetAction = {
      type: 'SET_BUDGET',
      payload: { category: 'Transport', month: '2026-03', limit: 100 },
    };
    const result = budgetReducer(initialState, action);
    expect(result.budgets).toHaveLength(2);
    expect(result.budgets[1]).toEqual({ category: 'Transport', month: '2026-03', limit: 100 });
  });

  it('SET_BUDGET updates existing budget for same category+month', () => {
    const action: BudgetAction = {
      type: 'SET_BUDGET',
      payload: { category: 'Food', month: '2026-03', limit: 300 },
    };
    const result = budgetReducer(initialState, action);
    expect(result.budgets).toHaveLength(1);
    expect(result.budgets[0]!.limit).toBe(300);
  });

  it('REMOVE_BUDGET removes by category+month', () => {
    const action: BudgetAction = {
      type: 'REMOVE_BUDGET',
      payload: { category: 'Food', month: '2026-03' },
    };
    const result = budgetReducer(initialState, action);
    expect(result.budgets).toHaveLength(0);
  });

  it('LOAD_BUDGETS replaces all budgets', () => {
    const newBudgets = [
      { category: 'Housing', month: '2026-03', limit: 1000 },
    ];
    const action: BudgetAction = {
      type: 'LOAD_BUDGETS',
      payload: newBudgets,
    };
    const result = budgetReducer(initialState, action);
    expect(result.budgets).toEqual(newBudgets);
  });

  it('unknown action returns state unchanged', () => {
    const result = budgetReducer(initialState, { type: 'UNKNOWN' } as unknown as BudgetAction);
    expect(result).toBe(initialState);
  });
});
