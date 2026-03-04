import { useState, useMemo } from "react";
import { useExpenses } from "../features/expenses";
import { CategoryPieChart, MonthlyBarChart } from "../features/charts";
import DateRangeFilter from "../shared/components/DateRangeFilter";

export default function ChartsPage() {
  const { expenses } = useExpenses();
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");

  const filtered = useMemo(() => {
    if (!startDate && !endDate) return expenses;
    return expenses.filter((e) => {
      if (startDate && e.date < startDate) return false;
      if (endDate && e.date > endDate) return false;
      return true;
    });
  }, [expenses, startDate, endDate]);

  return (
    <div>
      <h2>Spending Charts</h2>
      <DateRangeFilter
        startDate={startDate}
        endDate={endDate}
        onFilter={({ startDate: s, endDate: e }) => {
          setStartDate(s);
          setEndDate(e);
        }}
      />
      <CategoryPieChart expenses={filtered} />
      <MonthlyBarChart expenses={filtered} />
    </div>
  );
}
