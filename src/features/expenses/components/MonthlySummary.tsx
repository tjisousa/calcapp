import type { Expense } from "../types/expense";

interface MonthlySummaryProps {
  expenses: Expense[];
}

function formatMonth(yearMonth: string): string {
  const [year = "0", month = "1"] = yearMonth.split("-");
  const date = new Date(parseInt(year), parseInt(month) - 1);
  return date.toLocaleDateString("en-US", { year: "numeric", month: "long" });
}

export default function MonthlySummary({ expenses }: MonthlySummaryProps) {
  if (expenses.length === 0) {
    return null;
  }

  // Group by YYYY-MM
  const groups = new Map<string, Expense[]>();
  for (const expense of expenses) {
    const key = expense.date.slice(0, 7);
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key)!.push(expense);
  }

  // Sort months reverse chronologically
  const sortedMonths = [...groups.keys()].sort((a, b) => b.localeCompare(a));

  return (
    <div className="monthly-summary">
      <h3>Monthly Summary</h3>
      {sortedMonths.map((month, index) => {
        const monthExpenses = groups.get(month)!;
        const total = monthExpenses.reduce((sum, e) => sum + e.amount, 0);
        return (
          <details key={month} open={index === 0} role="group">
            <summary>
              {formatMonth(month)} ({monthExpenses.length} expense
              {monthExpenses.length !== 1 ? "s" : ""}) — €{total.toFixed(2)}
            </summary>
            <ul>
              {monthExpenses.map((e) => (
                <li key={e.id}>
                  {e.description}: €{e.amount.toFixed(2)} ({e.category})
                </li>
              ))}
            </ul>
          </details>
        );
      })}
    </div>
  );
}
