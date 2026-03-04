import { useState } from "react";
import { useBudget } from "../hooks/useBudget";
import { storageService } from "../../../shared/services/LocalStorageService";

function currentMonth(): string {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
}

export default function BudgetSettings() {
  const { budgets, setBudget, removeBudget } = useBudget();
  const categories = storageService.getCategories();
  const [month, setMonth] = useState(currentMonth());

  const monthBudgets = budgets.filter((b) => b.month === month);

  function handleSave(category: string, limitStr: string) {
    const limit = parseFloat(limitStr);
    if (isNaN(limit) || limit <= 0) return;
    setBudget({ category, month, limit });
  }

  return (
    <div className="budget-settings">
      <div className="form-group">
        <label htmlFor="budget-month">Month</label>
        <input
          id="budget-month"
          type="month"
          value={month}
          onChange={(e) => setMonth(e.target.value)}
        />
      </div>

      <ul className="budget-list">
        {categories.map((category) => {
          const existing = monthBudgets.find((b) => b.category === category);
          return (
            <BudgetRow
              key={category}
              category={category}
              currentLimit={existing?.limit}
              onSave={(limit) => handleSave(category, limit)}
              onRemove={() => removeBudget(category, month)}
            />
          );
        })}
      </ul>
    </div>
  );
}

function BudgetRow({
  category,
  currentLimit,
  onSave,
  onRemove,
}: {
  category: string;
  currentLimit?: number;
  onSave: (limit: string) => void;
  onRemove: () => void;
}) {
  const [limit, setLimit] = useState(currentLimit ? String(currentLimit) : "");

  return (
    <li className="budget-row">
      <span>{category}</span>
      <input
        type="number"
        min="0"
        step="0.01"
        value={limit}
        onChange={(e) => setLimit(e.target.value)}
        placeholder="Budget limit"
        aria-label={`Budget for ${category}`}
      />
      <button
        type="button"
        onClick={() => onSave(limit)}
        className="btn btn-primary"
      >
        Save
      </button>
      {currentLimit !== undefined && (
        <button type="button" onClick={onRemove} className="btn btn-danger">
          Remove
        </button>
      )}
    </li>
  );
}
