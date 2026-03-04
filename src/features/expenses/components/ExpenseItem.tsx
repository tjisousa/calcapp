import { Link } from 'react-router';
import type { Expense } from '../types/expense';

interface ExpenseItemProps {
  expense: Expense;
  onDelete: (id: string) => void;
}

export default function ExpenseItem({ expense, onDelete }: ExpenseItemProps) {
  const handleDelete = () => {
    if (window.confirm('Are you sure?')) {
      onDelete(expense.id);
    }
  };

  const formattedAmount = `€${expense.amount.toFixed(2)}`;

  return (
    <li className="expense-item">
      <span className="expense-amount">{formattedAmount}</span>
      <span className="expense-description">{expense.description}</span>
      <span className="expense-category">{expense.category}</span>
      <span className="expense-date">{expense.date}</span>
      <Link to={`/edit/${expense.id}`}>Edit</Link>
      <button type="button" onClick={handleDelete}>
        Delete
      </button>
    </li>
  );
}
