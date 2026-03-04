import { useExpenseState, useExpenseDispatch } from "../context/ExpenseContext";
import type { Expense } from "../types/expense";

export function useExpenses() {
  const { expenses } = useExpenseState();
  const dispatch = useExpenseDispatch();

  const addExpense = (expense: Expense) =>
    dispatch({ type: "ADD_EXPENSE", payload: expense });

  const editExpense = (expense: Expense) =>
    dispatch({ type: "EDIT_EXPENSE", payload: expense });

  const deleteExpense = (id: string) =>
    dispatch({ type: "DELETE_EXPENSE", payload: id });

  const total = expenses.reduce((sum, e) => sum + e.amount, 0);

  return { expenses, addExpense, editExpense, deleteExpense, total };
}
