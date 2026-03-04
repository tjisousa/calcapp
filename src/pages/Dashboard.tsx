import { useState } from 'react';
import type { Expense } from '../features/expenses/types/expense';
import { getExpenses, saveExpenses } from '../shared/services/LocalStorageService';
import ExpenseList from '../features/expenses/components/ExpenseList';
import MonthlySummary from '../features/expenses/components/MonthlySummary';

export default function Dashboard() {
  const [expenses, setExpenses] = useState<Expense[]>(() => getExpenses());

  function handleDelete(id: string) {
    const updated = expenses.filter(e => e.id !== id);
    saveExpenses(updated);
    setExpenses(updated);
  }

  return (
    <div>
      <h2>Expenses</h2>
      <ExpenseList expenses={expenses} onDelete={handleDelete} />
      <MonthlySummary expenses={expenses} />
    </div>
  );
}
