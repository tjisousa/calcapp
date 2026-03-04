import { expenseReducer, type ExpenseState, type ExpenseAction } from '../../../src/features/expenses/context/expenseReducer';
import type { Expense } from '../../../src/features/expenses/types/expense';

const mockExpense: Expense = {
  id: '1',
  amount: 25.5,
  description: 'Lunch',
  category: 'Food',
  date: '2026-03-01',
  currency: 'EUR',
  createdAt: '2026-03-01T12:00:00.000Z',
};

const initialState: ExpenseState = {
  expenses: [mockExpense],
};

describe('expenseReducer', () => {
  it('ADD_EXPENSE adds to list', () => {
    const newExpense: Expense = {
      id: '2',
      amount: 10,
      description: 'Coffee',
      category: 'Food',
      date: '2026-03-02',
      currency: 'EUR',
      createdAt: '2026-03-02T08:00:00.000Z',
    };

    const result = expenseReducer(initialState, {
      type: 'ADD_EXPENSE',
      payload: newExpense,
    });

    expect(result.expenses).toHaveLength(2);
    expect(result.expenses[1]).toEqual(newExpense);
  });

  it('EDIT_EXPENSE replaces matching expense', () => {
    const updated = { ...mockExpense, description: 'Dinner' };

    const result = expenseReducer(initialState, {
      type: 'EDIT_EXPENSE',
      payload: updated,
    });

    expect(result.expenses).toHaveLength(1);
    expect(result.expenses[0]?.description).toBe('Dinner');
  });

  it('DELETE_EXPENSE removes by id', () => {
    const result = expenseReducer(initialState, {
      type: 'DELETE_EXPENSE',
      payload: '1',
    });

    expect(result.expenses).toHaveLength(0);
  });

  it('SET_EXPENSES replaces entire list', () => {
    const newList: Expense[] = [
      {
        id: '3',
        amount: 100,
        description: 'Rent',
        category: 'Housing',
        date: '2026-03-01',
        currency: 'EUR',
        createdAt: '2026-03-01T00:00:00.000Z',
      },
    ];

    const result = expenseReducer(initialState, {
      type: 'SET_EXPENSES',
      payload: newList,
    });

    expect(result.expenses).toEqual(newList);
  });

  it('unknown action returns state unchanged', () => {
    const result = expenseReducer(initialState, {
      type: 'UNKNOWN_ACTION' as ExpenseAction['type'],
    } as ExpenseAction);

    expect(result).toBe(initialState);
  });
});
