import { renderHook } from "@testing-library/react";
import { useDebouncedStorage } from "../../../src/shared/hooks/useDebouncedStorage";

describe("useDebouncedStorage", () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it("calls save after delay", () => {
    const save = vi.fn();
    renderHook(() => useDebouncedStorage("key", save, "value", 300));

    expect(save).not.toHaveBeenCalled();
    vi.advanceTimersByTime(300);
    expect(save).toHaveBeenCalledWith("value");
  });

  it("debounces rapid changes — only last value wins", () => {
    const save = vi.fn();
    const { rerender } = renderHook(
      ({ value }) => useDebouncedStorage("key", save, value, 300),
      { initialProps: { value: "first" } },
    );

    rerender({ value: "second" });
    rerender({ value: "third" });

    vi.advanceTimersByTime(300);
    expect(save).toHaveBeenCalledTimes(1);
    expect(save).toHaveBeenCalledWith("third");
  });

  it("uses default delay of 300ms", () => {
    const save = vi.fn();
    renderHook(() => useDebouncedStorage("key", save, "value"));

    vi.advanceTimersByTime(299);
    expect(save).not.toHaveBeenCalled();
    vi.advanceTimersByTime(1);
    expect(save).toHaveBeenCalled();
  });
});
