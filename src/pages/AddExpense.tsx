import { useNavigate } from 'react-router';
import type { Expense } from '../features/expenses/types/expense';
import { getExpenses, saveExpenses, getCategories } from '../shared/services/LocalStorageService';
import ExpenseForm from '../features/expenses/components/ExpenseForm';

export default function AddExpense() {
  const navigate = useNavigate();

  function handleSubmit(expense: Expense) {
    const expenses = getExpenses();
    saveExpenses([...expenses, expense]);
    navigate('/');
  }

  return (
    <div>
      <h2>Add Expense</h2>
      <ExpenseForm onSubmit={handleSubmit} categories={getCategories()} />
    </div>
  );
}
