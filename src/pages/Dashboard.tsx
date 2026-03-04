import { useExpenses, ExpenseList, MonthlySummary } from '../features/expenses';

export default function Dashboard() {
  const { expenses, deleteExpense } = useExpenses();

  return (
    <div>
      <h2>Expenses</h2>
      <ExpenseList expenses={expenses} onDelete={deleteExpense} />
      <MonthlySummary expenses={expenses} />
    </div>
  );
}
