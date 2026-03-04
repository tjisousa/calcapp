import { useParams, useNavigate } from "react-router";
import type { Expense } from "../features/expenses/types/expense";
import { useExpenses, ExpenseForm } from "../features/expenses";
import { storageService } from "../shared/services/LocalStorageService";

export default function EditExpense() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { expenses, editExpense } = useExpenses();
  const expense = expenses.find((e) => e.id === id);
  const categories = storageService.getCategories();

  if (!expense) {
    return (
      <div>
        <h2>Expense not found</h2>
      </div>
    );
  }

  function handleSubmit(updated: Expense) {
    editExpense(updated);
    navigate("/");
  }

  return (
    <div>
      <h2>Edit Expense</h2>
      <ExpenseForm
        onSubmit={handleSubmit}
        initialExpense={expense}
        categories={categories}
      />
    </div>
  );
}
