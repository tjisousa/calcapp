import { useBudgetState, useBudgetDispatch } from "../context/BudgetContext";
import type { BudgetLimit } from "../../expenses/types/expense";

export function useBudget() {
  const { budgets } = useBudgetState();
  const dispatch = useBudgetDispatch();

  const setBudget = (budget: BudgetLimit) =>
    dispatch({ type: "SET_BUDGET", payload: budget });

  const removeBudget = (category: string, month: string) =>
    dispatch({ type: "REMOVE_BUDGET", payload: { category, month } });

  const getBudgetForCategory = (category: string, month: string) =>
    budgets.find((b) => b.category === category && b.month === month);

  return { budgets, setBudget, removeBudget, getBudgetForCategory };
}
