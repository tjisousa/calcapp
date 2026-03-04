import type { Expense } from "../types/expense";
import { exportToCSV } from "../services/csvExportService";

interface ExportButtonProps {
  expenses: Expense[];
}

export default function ExportButton({ expenses }: ExportButtonProps) {
  return (
    <button
      type="button"
      onClick={() => exportToCSV(expenses)}
      disabled={expenses.length === 0}
      aria-label="Export expenses as CSV"
    >
      Export CSV
    </button>
  );
}
