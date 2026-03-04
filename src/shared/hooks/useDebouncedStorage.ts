import { useEffect, useRef } from "react";

export function useDebouncedStorage<T>(
  key: string,
  save: (value: T) => void,
  value: T,
  delay = 300,
) {
  const timeoutRef = useRef<ReturnType<typeof setTimeout>>(undefined);

  useEffect(() => {
    timeoutRef.current = setTimeout(() => {
      save(value);
    }, delay);
    return () => clearTimeout(timeoutRef.current);
  }, [key, save, value, delay]);
}
