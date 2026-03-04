import type { BudgetLimit } from "../../expenses/types/expense";

export interface BudgetState {
  budgets: BudgetLimit[];
}

export type BudgetAction =
  | { type: "SET_BUDGET"; payload: BudgetLimit }
  | { type: "REMOVE_BUDGET"; payload: { category: string; month: string } }
  | { type: "LOAD_BUDGETS"; payload: BudgetLimit[] };

export function budgetReducer(
  state: BudgetState,
  action: BudgetAction,
): BudgetState {
  switch (action.type) {
    case "SET_BUDGET": {
      const exists = state.budgets.findIndex(
        (b) =>
          b.category === action.payload.category &&
          b.month === action.payload.month,
      );
      if (exists >= 0) {
        const updated = [...state.budgets];
        updated[exists] = action.payload;
        return { ...state, budgets: updated };
      }
      return { ...state, budgets: [...state.budgets, action.payload] };
    }
    case "REMOVE_BUDGET":
      return {
        ...state,
        budgets: state.budgets.filter(
          (b) =>
            !(
              b.category === action.payload.category &&
              b.month === action.payload.month
            ),
        ),
      };
    case "LOAD_BUDGETS":
      return { ...state, budgets: action.payload };
    default:
      return state;
  }
}
