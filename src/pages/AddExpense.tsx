import { useNavigate } from 'react-router';
import type { Expense } from '../types/expense';
import { getExpenses, saveExpenses } from '../utils/storage';
import ExpenseForm from '../components/ExpenseForm';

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
      <ExpenseForm onSubmit={handleSubmit} />
    </div>
  );
}
