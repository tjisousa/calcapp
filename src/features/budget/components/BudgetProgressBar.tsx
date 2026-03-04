interface BudgetProgressBarProps {
  spent: number;
  limit: number;
  currency?: string;
}

export default function BudgetProgressBar({
  spent,
  limit,
  currency = "EUR",
}: BudgetProgressBarProps) {
  const percentage = limit > 0 ? Math.round((spent / limit) * 100) : 0;
  const color =
    percentage >= 100
      ? "var(--danger)"
      : percentage >= 80
        ? "var(--warning)"
        : "var(--success)";

  return (
    <div className="budget-progress">
      <div
        className="budget-progress-bar"
        style={{
          width: `${Math.min(percentage, 100)}%`,
          backgroundColor: color,
        }}
        role="progressbar"
        aria-valuenow={percentage}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-label={`Budget usage ${percentage}%`}
      />
      <span className="budget-progress-text">
        {spent.toFixed(2)} / {limit.toFixed(2)} {currency} ({percentage}%)
      </span>
    </div>
  );
}
