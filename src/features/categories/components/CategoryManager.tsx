import { useState } from "react";
import {
  getCategories,
  saveCategories,
  getExpenses,
  saveExpenses,
} from "../../../shared/services/LocalStorageService";

export default function CategoryManager() {
  const [categories, setCategories] = useState<string[]>(() => getCategories());
  const [newCategory, setNewCategory] = useState("");
  const [error, setError] = useState("");

  function handleAdd() {
    const trimmed = newCategory.trim();
    if (!trimmed) {
      setError("Category name cannot be empty.");
      return;
    }
    if (categories.includes(trimmed)) {
      setError("Category already exists.");
      return;
    }
    const updated = [...categories, trimmed];
    saveCategories(updated);
    setCategories(updated);
    setNewCategory("");
    setError("");
  }

  function handleDelete(category: string) {
    const expenses = getExpenses();
    const affected = expenses.filter((e) => e.category === category);

    const message =
      affected.length > 0
        ? `${affected.length} expense(s) will be moved to 'Other'. Continue?`
        : `Delete category "${category}"?`;

    if (!window.confirm(message)) return;

    // Reassign expenses
    if (affected.length > 0) {
      const updated = expenses.map((e) =>
        e.category === category ? { ...e, category: "Other" } : e,
      );
      saveExpenses(updated);
    }

    // Remove category
    const updatedCats = categories.filter((c) => c !== category);
    saveCategories(updatedCats);
    setCategories(updatedCats);
  }

  return (
    <div className="category-manager">
      <h2>Manage Categories</h2>

      {error && <p role="alert">{error}</p>}

      <div>
        <label htmlFor="new-category">New Category</label>
        <input
          id="new-category"
          type="text"
          value={newCategory}
          onChange={(e) => setNewCategory(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") handleAdd();
          }}
        />
        <button type="button" onClick={handleAdd}>
          Add
        </button>
      </div>

      <ul>
        {categories.map((cat) => (
          <li key={cat}>
            <span>{cat}</span>
            {cat !== "Other" && (
              <button type="button" onClick={() => handleDelete(cat)}>
                Delete
              </button>
            )}
          </li>
        ))}
      </ul>
    </div>
  );
}
