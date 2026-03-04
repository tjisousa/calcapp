import { useNavigate } from "react-router";
import type { Expense } from "../features/expenses/types/expense";
import { useExpenses, ExpenseForm } from "../features/expenses";
import { storageService } from "../shared/services/LocalStorageService";

export default function AddExpense() {
  const navigate = useNavigate();
  const { addExpense } = useExpenses();

  function handleSubmit(expense: Expense) {
    addExpense(expense);
    navigate("/");
  }

  return (
    <div>
      <h2>Add Expense</h2>
      <ExpenseForm
        onSubmit={handleSubmit}
        categories={storageService.getCategories()}
      />
    </div>
  );
}
