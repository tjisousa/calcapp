import { useState, useMemo, useEffect } from "react";

export function usePagination<T>(items: T[], pageSize = 20) {
  const [page, setPage] = useState(1);
  const totalPages = Math.ceil(items.length / pageSize);

  const paginatedItems = useMemo(
    () => items.slice((page - 1) * pageSize, page * pageSize),
    [items, page, pageSize],
  );

  // Reset to page 1 when items change
  useEffect(() => {
    setPage(1);
  }, [items.length]);

  return {
    items: paginatedItems,
    page,
    totalPages,
    setPage,
    totalItems: items.length,
  };
}
