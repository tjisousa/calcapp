import type { Expense } from "../types/expense";

export function buildCSV(expenses: Expense[]): string {
  const header = "id,date,description,category,amount,currency";
  const rows = expenses.map(
    (e) =>
      `${e.id},${e.date},"${e.description.replace(/"/g, '""')}",${e.category},${e.amount},${e.currency}`,
  );
  return [header, ...rows].join("\n");
}

export function exportToCSV(expenses: Expense[]): void {
  const csv = buildCSV(expenses);
  const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = `calcapp-expenses-${new Date().toISOString().split("T")[0]}.csv`;
  link.click();
  URL.revokeObjectURL(url);
}
