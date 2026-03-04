import { useState, useMemo } from "react";
import { Link } from "react-router";
import type { Expense } from "../types/expense";
import ExpenseItem from "./ExpenseItem";
import SearchBar from "../../../shared/components/SearchBar";
import Pagination from "../../../shared/components/Pagination";
import { usePagination } from "../../../shared/hooks/usePagination";
import { useCurrencyState } from "../../currency/context/CurrencyContext";

type SortField = "date" | "amount" | "category";
type SortDirection = "asc" | "desc";

interface ExpenseListProps {
  expenses: Expense[];
  onDelete: (id: string) => void;
}

const CURRENCY_SYMBOLS: Record<string, string> = {
  EUR: "€",
  USD: "$",
  GBP: "£",
  CHF: "CHF\u00A0",
};

export default function ExpenseList({ expenses, onDelete }: ExpenseListProps) {
  const { baseCurrency, rates } = useCurrencyState();
  const [sortField, setSortField] = useState<SortField>("date");
  const [sortDirection, setSortDirection] = useState<SortDirection>("desc");
  const [searchQuery, setSearchQuery] = useState("");

  // Filter
  const filtered = useMemo(
    () =>
      searchQuery
        ? expenses.filter((e) =>
            e.description.toLowerCase().includes(searchQuery.toLowerCase()),
          )
        : expenses,
    [expenses, searchQuery],
  );

  // Sort
  const sorted = useMemo(
    () =>
      [...filtered].sort((a, b) => {
        let cmp = 0;
        if (sortField === "date") cmp = a.date.localeCompare(b.date);
        else if (sortField === "amount") cmp = a.amount - b.amount;
        else if (sortField === "category")
          cmp = a.category.localeCompare(b.category);
        return sortDirection === "asc" ? cmp : -cmp;
      }),
    [filtered, sortField, sortDirection],
  );

  const {
    items: paginatedExpenses,
    page,
    totalPages,
    setPage,
  } = usePagination(sorted, 20);

  const total = useMemo(
    () =>
      filtered.reduce((sum, e) => {
        if (!rates || e.currency === baseCurrency) return sum + e.amount;
        const fromRate = rates.rates[e.currency] ?? 1;
        return sum + e.amount / fromRate;
      }, 0),
    [filtered, rates, baseCurrency],
  );

  function handleSort(field: SortField) {
    if (field === sortField) {
      setSortDirection((d) => (d === "asc" ? "desc" : "asc"));
    } else {
      setSortField(field);
      setSortDirection("asc");
    }
  }

  if (expenses.length === 0) {
    return (
      <div className="expense-list-empty">
        <p>
          No expenses yet. <Link to="/add">Add your first!</Link>
        </p>
      </div>
    );
  }

  return (
    <div className="expense-list">
      <SearchBar onSearch={setSearchQuery} />
      <h2>
        Total: {CURRENCY_SYMBOLS[baseCurrency] ?? ""}
        {total.toFixed(2)}
      </h2>

      <div className="sort-controls">
        <span>Sort by: </span>
        <button
          type="button"
          onClick={() => handleSort("date")}
          aria-pressed={sortField === "date"}
        >
          Date{" "}
          {sortField === "date" &&
            (sortDirection === "asc" ? "\u2191" : "\u2193")}
        </button>
        <button
          type="button"
          onClick={() => handleSort("amount")}
          aria-pressed={sortField === "amount"}
        >
          Amount{" "}
          {sortField === "amount" &&
            (sortDirection === "asc" ? "\u2191" : "\u2193")}
        </button>
        <button
          type="button"
          onClick={() => handleSort("category")}
          aria-pressed={sortField === "category"}
        >
          Category{" "}
          {sortField === "category" &&
            (sortDirection === "asc" ? "\u2191" : "\u2193")}
        </button>
      </div>

      {sorted.length === 0 ? (
        <p>No expenses match your search.</p>
      ) : (
        <>
          <ul>
            {paginatedExpenses.map((expense) => (
              <ExpenseItem
                key={expense.id}
                expense={expense}
                onDelete={onDelete}
              />
            ))}
          </ul>
          <Pagination
            page={page}
            totalPages={totalPages}
            onPageChange={setPage}
          />
        </>
      )}
    </div>
  );
}
