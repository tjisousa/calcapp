import type { Expense } from "../types/expense";

export interface ExpenseState {
  expenses: Expense[];
}

export type ExpenseAction =
  | { type: "ADD_EXPENSE"; payload: Expense }
  | { type: "ADD_EXPENSES"; payload: Expense[] }
  | { type: "EDIT_EXPENSE"; payload: Expense }
  | { type: "DELETE_EXPENSE"; payload: string }
  | { type: "SET_EXPENSES"; payload: Expense[] };

export function expenseReducer(
  state: ExpenseState,
  action: ExpenseAction,
): ExpenseState {
  switch (action.type) {
    case "ADD_EXPENSE":
      return { ...state, expenses: [...state.expenses, action.payload] };
    case "ADD_EXPENSES":
      return { ...state, expenses: [...state.expenses, ...action.payload] };
    case "EDIT_EXPENSE":
      return {
        ...state,
        expenses: state.expenses.map((e) =>
          e.id === action.payload.id ? action.payload : e,
        ),
      };
    case "DELETE_EXPENSE":
      return {
        ...state,
        expenses: state.expenses.filter((e) => e.id !== action.payload),
      };
    case "SET_EXPENSES":
      return { ...state, expenses: action.payload };
    default:
      return state;
  }
}
