import { renderHook, act } from "@testing-library/react";
import { usePagination } from "../../../src/shared/hooks/usePagination";

describe("usePagination", () => {
  const items = Array.from({ length: 50 }, (_, i) => i + 1);

  it("returns first page of items with default page size", () => {
    const { result } = renderHook(() => usePagination(items, 20));
    expect(result.current.items).toHaveLength(20);
    expect(result.current.items[0]).toBe(1);
    expect(result.current.items[19]).toBe(20);
    expect(result.current.page).toBe(1);
    expect(result.current.totalPages).toBe(3);
    expect(result.current.totalItems).toBe(50);
  });

  it("navigates to next page", () => {
    const { result } = renderHook(() => usePagination(items, 20));
    act(() => result.current.setPage(2));
    expect(result.current.items[0]).toBe(21);
    expect(result.current.items[19]).toBe(40);
    expect(result.current.page).toBe(2);
  });

  it("handles last page with fewer items", () => {
    const { result } = renderHook(() => usePagination(items, 20));
    act(() => result.current.setPage(3));
    expect(result.current.items).toHaveLength(10);
    expect(result.current.items[0]).toBe(41);
  });

  it("resets to page 1 when items count changes", () => {
    const { result, rerender } = renderHook(
      ({ items }) => usePagination(items, 20),
      { initialProps: { items } },
    );
    act(() => result.current.setPage(2));
    expect(result.current.page).toBe(2);

    rerender({ items: items.slice(0, 10) });
    expect(result.current.page).toBe(1);
  });

  it("returns single page for small item count", () => {
    const { result } = renderHook(() => usePagination([1, 2, 3], 20));
    expect(result.current.totalPages).toBe(1);
    expect(result.current.items).toHaveLength(3);
  });
});
