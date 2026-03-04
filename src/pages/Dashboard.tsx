import { useState, useMemo } from "react";
import { useExpenses, ExpenseList, MonthlySummary } from "../features/expenses";
import ExportButton from "../features/expenses/components/ExportButton";
import { BudgetAlert, useBudgetState } from "../features/budget";
import DateRangeFilter from "../shared/components/DateRangeFilter";

function currentMonth(): string {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
}

export default function Dashboard() {
  const { expenses, deleteExpense } = useExpenses();
  const { budgets } = useBudgetState();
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
      <h2>Expenses</h2>
      <BudgetAlert
        expenses={expenses}
        budgets={budgets}
        month={currentMonth()}
      />
      <DateRangeFilter
        startDate={startDate}
        endDate={endDate}
        onFilter={({ startDate: s, endDate: e }) => {
          setStartDate(s);
          setEndDate(e);
        }}
      />
      <ExportButton expenses={filtered} />
      <ExpenseList expenses={filtered} onDelete={deleteExpense} />
      <MonthlySummary expenses={filtered} />
    </div>
  );
}
