import { memo } from "react";
import { Link } from "react-router";
import type { Expense } from "../types/expense";

interface ExpenseItemProps {
  expense: Expense;
  onDelete: (id: string) => void;
}

const CURRENCY_SYMBOLS: Record<string, string> = {
  EUR: "\u20AC",
  USD: "$",
  GBP: "\u00A3",
  CHF: "CHF\u00A0",
};

export default memo(function ExpenseItem({
  expense,
  onDelete,
}: ExpenseItemProps) {
  const handleDelete = () => {
    if (window.confirm("Are you sure?")) {
      onDelete(expense.id);
    }
  };

  const symbol = CURRENCY_SYMBOLS[expense.currency] ?? "";
  const formattedAmount = `${symbol}${expense.amount.toFixed(2)}`;
  const isRecurring = !!expense.recurring;

  return (
    <li className="expense-item">
      <span className="expense-amount">{formattedAmount}</span>
      <span className="expense-description">
        {expense.description}
        {isRecurring && (
          <span className="recurring-badge" title="Recurring expense">
            {" "}
            ↻
          </span>
        )}
      </span>
      <span className="expense-category">{expense.category}</span>
      <span className="expense-date">{expense.date}</span>
      <Link to={`/edit/${expense.id}`}>Edit</Link>
      <button type="button" onClick={handleDelete}>
        Delete
      </button>
    </li>
  );
});
