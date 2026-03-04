import type { Expense, BudgetLimit } from "../../expenses/types/expense";
import BudgetProgressBar from "./BudgetProgressBar";

interface BudgetAlertProps {
  expenses: Expense[];
  budgets: BudgetLimit[];
  month: string; // "YYYY-MM"
}

export default function BudgetAlert({
  expenses,
  budgets,
  month,
}: BudgetAlertProps) {
  const monthExpenses = expenses.filter((e) => e.date.startsWith(month));

  const alerts = budgets
    .filter((b) => b.month === month)
    .map((budget) => {
      const spent = monthExpenses
        .filter((e) => e.category === budget.category)
        .reduce((sum, e) => sum + e.amount, 0);
      const percentage = budget.limit > 0 ? (spent / budget.limit) * 100 : 0;
      return { ...budget, spent, percentage };
    })
    .filter((a) => a.percentage >= 80);

  if (alerts.length === 0) return null;

  return (
    <div className="budget-alerts" aria-live="polite">
      {alerts.map((alert) => (
        <div
          key={`${alert.category}-${alert.month}`}
          className={`budget-alert ${alert.percentage > 100 ? "budget-alert-danger" : "budget-alert-warning"}`}
        >
          <strong>
            {alert.percentage > 100 ? "Budget exceeded" : "Budget warning"}:{" "}
            {alert.category}
          </strong>
          <BudgetProgressBar spent={alert.spent} limit={alert.limit} />
        </div>
      ))}
    </div>
  );
}
