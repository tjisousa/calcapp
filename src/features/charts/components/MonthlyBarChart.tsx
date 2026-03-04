import { useMemo } from "react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import type { Expense } from "../../expenses/types/expense";

interface MonthlyBarChartProps {
  expenses: Expense[];
}

export default function MonthlyBarChart({ expenses }: MonthlyBarChartProps) {
  const chartData = useMemo(
    () =>
      Object.entries(
        expenses.reduce<Record<string, number>>((acc, exp) => {
          const month = exp.date.slice(0, 7); // YYYY-MM
          acc[month] = (acc[month] || 0) + exp.amount;
          return acc;
        }, {}),
      )
        .map(([month, total]) => ({
          month,
          total: Math.round(total * 100) / 100,
        }))
        .sort((a, b) => a.month.localeCompare(b.month)),
    [expenses],
  );

  if (chartData.length === 0) {
    return <p>No expense data to display.</p>;
  }

  return (
    <div data-testid="monthly-bar-chart">
      <h3>Monthly Spending</h3>
      <ResponsiveContainer width="100%" height={300}>
        <BarChart data={chartData}>
          <XAxis dataKey="month" />
          <YAxis />
          <Tooltip />
          <Bar dataKey="total" fill="var(--accent, #3b82f6)" />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
