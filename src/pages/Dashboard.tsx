import { useState } from 'react';
import type { Expense } from '../types/expense';
import { getExpenses, saveExpenses } from '../utils/storage';
import ExpenseList from '../components/ExpenseList';
import MonthlySummary from '../components/MonthlySummary';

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
