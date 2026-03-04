import { useExpenses } from '../features/expenses';
import { CategoryPieChart, MonthlyBarChart } from '../features/charts';

export default function ChartsPage() {
  const { expenses } = useExpenses();

  return (
    <div>
      <h2>Spending Charts</h2>
      <CategoryPieChart expenses={expenses} />
      <MonthlyBarChart expenses={expenses} />
    </div>
  );
}
