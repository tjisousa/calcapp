import { useParams, useNavigate } from 'react-router';
import type { Expense } from '../features/expenses/types/expense';
import { getExpenses, saveExpenses, getCategories } from '../shared/services/LocalStorageService';
import ExpenseForm from '../features/expenses/components/ExpenseForm';

export default function EditExpense() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const expenses = getExpenses();
  const expense = expenses.find((e) => e.id === id);
  const categories = getCategories();

  if (!expense) {
    return (
      <div>
        <h2>Expense not found</h2>
      </div>
    );
  }

  function handleSubmit(updated: Expense) {
    const all = getExpenses();
    const idx = all.findIndex((e) => e.id === updated.id);
    if (idx !== -1) {
      all[idx] = updated;
    }
    saveExpenses(all);
    navigate('/');
  }

  return (
    <div>
      <h2>Edit Expense</h2>
      <ExpenseForm onSubmit={handleSubmit} initialExpense={expense} categories={categories} />
    </div>
  );
}
