import { useState } from 'react';
import type { Expense } from '../types/expense';
import { DEFAULT_CATEGORIES } from '../../../shared/constants';

interface ExpenseFormProps {
  onSubmit: (expense: Expense) => void;
  initialExpense?: Expense;
  categories?: string[];
}

function todayISO(): string {
  const d = new Date();
  const yyyy = d.getFullYear();
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  const dd = String(d.getDate()).padStart(2, '0');
  return `${yyyy}-${mm}-${dd}`;
}

export default function ExpenseForm({ onSubmit, initialExpense, categories }: ExpenseFormProps) {
  const isEditing = !!initialExpense;
  const categoryList = categories ?? [...DEFAULT_CATEGORIES];

  const [amount, setAmount] = useState(initialExpense ? String(initialExpense.amount) : '');
  const [description, setDescription] = useState(initialExpense?.description ?? '');
  const [category, setCategory] = useState(initialExpense?.category ?? categoryList[0] ?? '');
  const [date, setDate] = useState(initialExpense?.date ?? todayISO());
  const [error, setError] = useState('');

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError('');

    const parsedAmount = parseFloat(amount);

    if (!amount || isNaN(parsedAmount) || parsedAmount <= 0) {
      setError('Amount is required and must be greater than zero.');
      return;
    }

    if (!description.trim()) {
      setError('Description is required.');
      return;
    }

    const expense: Expense = {
      id: isEditing ? initialExpense.id : crypto.randomUUID(),
      amount: parsedAmount,
      description: description.trim(),
      category,
      date,
      createdAt: isEditing ? initialExpense.createdAt : new Date().toISOString(),
    };

    onSubmit(expense);

    // Only clear form for new expenses; parent handles navigation for edits
    if (!isEditing) {
      setAmount('');
      setDescription('');
      setCategory(categoryList[0] ?? '');
      setDate(todayISO());
      setError('');
    }
  }

  return (
    <form onSubmit={handleSubmit} noValidate>
      {error && <p id="form-error" role="alert">{error}</p>}

      <div>
        <label htmlFor="expense-amount">Amount</label>
        <input
          id="expense-amount"
          type="number"
          min="0.01"
          step="0.01"
          value={amount}
          onChange={(e) => setAmount(e.target.value)}
          aria-describedby={error ? 'form-error' : undefined}
        />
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

      <button type="submit">{isEditing ? 'Save Changes' : 'Add Expense'}</button>
    </form>
  );
}
