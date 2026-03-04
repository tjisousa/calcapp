import { useExpenses, ExpenseList, MonthlySummary } from '../features/expenses';
import { BudgetAlert } from '../features/budget';
import { useBudgetState } from '../features/budget';

function currentMonth(): string {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
}

export default function Dashboard() {
  const { expenses, deleteExpense } = useExpenses();
  const { budgets } = useBudgetState();

  return (
    <div>
      <h2>Expenses</h2>
      <BudgetAlert expenses={expenses} budgets={budgets} month={currentMonth()} />
      <ExpenseList expenses={expenses} onDelete={deleteExpense} />
      <MonthlySummary expenses={expenses} />
    </div>
  );
}
