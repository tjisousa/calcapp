import { buildCSV } from "../../../src/features/expenses/services/csvExportService";
import type { Expense } from "../../../src/features/expenses/types/expense";

function makeExpense(overrides: Partial<Expense> = {}): Expense {
  return {
    id: "1",
    amount: 42.5,
    description: "Test expense",
    category: "Food",
    date: "2026-03-04",
    currency: "EUR",
    createdAt: "2026-03-04T12:00:00.000Z",
    ...overrides,
  };
}

describe("buildCSV", () => {
  it("generates correct CSV header and row", () => {
    const csv = buildCSV([makeExpense()]);
    const lines = csv.split("\n");
    expect(lines[0]).toBe("id,date,description,category,amount,currency");
    expect(lines[1]).toBe('1,2026-03-04,"Test expense",Food,42.5,EUR');
  });

  it("handles descriptions with commas", () => {
    const csv = buildCSV([
      makeExpense({ description: "Coffee, tea, and snacks" }),
    ]);
    const lines = csv.split("\n");
    expect(lines[1]).toContain('"Coffee, tea, and snacks"');
  });

  it("handles descriptions with quotes", () => {
    const csv = buildCSV([
      makeExpense({ description: 'The "best" lunch' }),
    ]);
    const lines = csv.split("\n");
    expect(lines[1]).toContain('"The ""best"" lunch"');
  });

  it("generates correct number of rows", () => {
    const expenses = [
      makeExpense({ id: "1" }),
      makeExpense({ id: "2" }),
      makeExpense({ id: "3" }),
    ];
    const csv = buildCSV(expenses);
    const lines = csv.split("\n");
    expect(lines).toHaveLength(4); // header + 3 rows
  });

  it("returns only header for empty array", () => {
    const csv = buildCSV([]);
    expect(csv).toBe("id,date,description,category,amount,currency");
  });
});
