import { useState } from "react";
import type { Expense, CurrencyCode, RecurringConfig } from "../types/expense";
import { DEFAULT_CATEGORIES } from "../../../shared/constants";
import { useCurrencyState } from "../../currency/context/CurrencyContext";

interface ExpenseFormProps {
  onSubmit: (expense: Expense) => void;
  initialExpense?: Expense;
  categories?: string[];
}

const CURRENCIES: CurrencyCode[] = ["EUR", "USD", "GBP", "CHF"];

function todayISO(): string {
  const d = new Date();
  const yyyy = d.getFullYear();
  const mm = String(d.getMonth() + 1).padStart(2, "0");
  const dd = String(d.getDate()).padStart(2, "0");
  return `${yyyy}-${mm}-${dd}`;
}

export default function ExpenseForm({
  onSubmit,
  initialExpense,
  categories,
}: ExpenseFormProps) {
  const isEditing = !!initialExpense;
  const categoryList = categories ?? [...DEFAULT_CATEGORIES];
  const { baseCurrency, rates } = useCurrencyState();

  const [amount, setAmount] = useState(
    initialExpense ? String(initialExpense.amount) : "",
  );
  const [description, setDescription] = useState(
    initialExpense?.description ?? "",
  );
  const [category, setCategory] = useState(
    initialExpense?.category ?? categoryList[0] ?? "",
  );
  const [date, setDate] = useState(initialExpense?.date ?? todayISO());
  const [currency, setCurrency] = useState<CurrencyCode>(
    initialExpense?.currency ?? baseCurrency,
  );
  const [isRecurring, setIsRecurring] = useState(
    !!initialExpense?.recurring && !initialExpense.recurring.isGenerated,
  );
  const [frequency, setFrequency] = useState<RecurringConfig["frequency"]>(
    initialExpense?.recurring?.frequency ?? "monthly",
  );
  const [recurringEndDate, setRecurringEndDate] = useState(
    initialExpense?.recurring?.endDate ?? "",
  );
  const [error, setError] = useState("");

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");

    const parsedAmount = parseFloat(amount);

    if (!amount || isNaN(parsedAmount) || parsedAmount <= 0) {
      setError("Amount is required and must be greater than zero.");
      return;
    }

    if (!description.trim()) {
      setError("Description is required.");
      return;
    }

    const exchangeRate = rates?.rates[currency] ?? 1;

    const expense: Expense = {
      id: isEditing ? initialExpense.id : crypto.randomUUID(),
      amount: parsedAmount,
      description: description.trim(),
      category,
      date,
      currency,
      exchangeRate,
      createdAt: isEditing
        ? initialExpense.createdAt
        : new Date().toISOString(),
    };

    if (isRecurring) {
      expense.recurring = {
        frequency,
        startDate: date,
        endDate: recurringEndDate || undefined,
        isGenerated: false,
      };
    }

    onSubmit(expense);

    if (!isEditing) {
      setAmount("");
      setDescription("");
      setCategory(categoryList[0] ?? "");
      setDate(todayISO());
      setCurrency(baseCurrency);
      setIsRecurring(false);
      setFrequency("monthly");
      setRecurringEndDate("");
      setError("");
    }
  }

  return (
    <form onSubmit={handleSubmit} noValidate>
      {error && (
        <p id="form-error" role="alert">
          {error}
        </p>
      )}

      <div>
        <label htmlFor="expense-amount">Amount</label>
        <div className="amount-row">
          <input
            id="expense-amount"
            type="number"
            min="0.01"
            step="0.01"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            aria-describedby={error ? "form-error" : undefined}
          />
          <select
            value={currency}
            onChange={(e) => setCurrency(e.target.value as CurrencyCode)}
            aria-label="Currency"
          >
            {CURRENCIES.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div>
        <label htmlFor="expense-description">Description</label>
        <input
          id="expense-description"
          type="text"
          required
          value={description}
          onChange={(e) => setDescription(e.target.value)}
        />
      </div>

      <div>
        <label htmlFor="expense-category">Category</label>
        <select
          id="expense-category"
          value={category}
          onChange={(e) => setCategory(e.target.value)}
        >
          {categoryList.map((cat) => (
            <option key={cat} value={cat}>
              {cat}
            </option>
          ))}
        </select>
      </div>

      <div>
        <label htmlFor="expense-date">Date</label>
        <input
          id="expense-date"
          type="date"
          value={date}
          onChange={(e) => setDate(e.target.value)}
        />
      </div>

      <div className="recurring-toggle">
        <label>
          <input
            type="checkbox"
            checked={isRecurring}
            onChange={(e) => setIsRecurring(e.target.checked)}
          />{" "}
          Make recurring
        </label>
      </div>

      {isRecurring && (
        <div className="recurring-options">
          <div>
            <label htmlFor="recurring-frequency">Frequency</label>
            <select
              id="recurring-frequency"
              value={frequency}
              onChange={(e) =>
                setFrequency(e.target.value as RecurringConfig["frequency"])
              }
            >
              <option value="weekly">Weekly</option>
              <option value="monthly">Monthly</option>
              <option value="yearly">Yearly</option>
            </select>
          </div>
          <div>
            <label htmlFor="recurring-end-date">End date (optional)</label>
            <input
              id="recurring-end-date"
              type="date"
              value={recurringEndDate}
              onChange={(e) => setRecurringEndDate(e.target.value)}
            />
          </div>
        </div>
      )}

      <button type="submit">
        {isEditing ? "Save Changes" : "Add Expense"}
      </button>
    </form>
  );
}
