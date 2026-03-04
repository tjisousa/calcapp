import { useMemo } from "react";
import {
  PieChart,
  Pie,
  Cell,
  Legend,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import type { Expense } from "../../expenses/types/expense";

const COLORS = [
  "#C0533E",
  "#4A7C59",
  "#C68B2C",
  "#5B7FA5",
  "#8B6E99",
  "#D4856A",
  "#5E9B8A",
  "#B08D4E",
];

interface CategoryPieChartProps {
  expenses: Expense[];
}

export default function CategoryPieChart({ expenses }: CategoryPieChartProps) {
  const chartData = useMemo(
    () =>
      Object.entries(
        expenses.reduce<Record<string, number>>((acc, exp) => {
          acc[exp.category] = (acc[exp.category] || 0) + exp.amount;
          return acc;
        }, {}),
      ).map(([name, value]) => ({
        name,
        value: Math.round(value * 100) / 100,
      })),
    [expenses],
  );

  if (chartData.length === 0) {
    return <p>No expense data to display.</p>;
  }

  return (
    <div data-testid="category-pie-chart">
      <h3>Spending by Category</h3>
      <ResponsiveContainer width="100%" height={300}>
        <PieChart>
          <Pie
            data={chartData}
            dataKey="value"
            nameKey="name"
            cx="50%"
            cy="50%"
            outerRadius={100}
            label
          >
            {chartData.map((_, index) => (
              <Cell key={index} fill={COLORS[index % COLORS.length]} />
            ))}
          </Pie>
          <Tooltip />
          <Legend />
        </PieChart>
      </ResponsiveContainer>
    </div>
  );
}
