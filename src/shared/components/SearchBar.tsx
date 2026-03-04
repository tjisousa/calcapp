import { useState } from "react";

interface SearchBarProps {
  onSearch: (query: string) => void;
}

export default function SearchBar({ onSearch }: SearchBarProps) {
  const [query, setQuery] = useState("");

  function handleChange(value: string) {
    setQuery(value);
    onSearch(value);
  }

  function handleClear() {
    setQuery("");
    onSearch("");
  }

  return (
    <div className="search-bar">
      <label htmlFor="expense-search">Search</label>
      <input
        id="expense-search"
        type="text"
        placeholder="Search expenses..."
        value={query}
        onChange={(e) => handleChange(e.target.value)}
      />
      {query && (
        <button type="button" onClick={handleClear}>
          Clear
        </button>
      )}
    </div>
  );
}
