import { useState, useCallback } from "react";
import { storageService } from "../../../shared/services/LocalStorageService";
import { FALLBACK_CATEGORY } from "../../../shared/constants";

export function useCategories() {
  const [categories, setCategories] = useState<string[]>(() =>
    storageService.getCategories(),
  );

  const addCategory = useCallback((name: string) => {
    setCategories((prev) => {
      const updated = [...prev, name];
      storageService.saveCategories(updated);
      return updated;
    });
  }, []);

  const deleteCategory = useCallback(
    (name: string, reassignExpenses: () => void) => {
      reassignExpenses();
      setCategories((prev) => {
        const updated = prev.filter((c) => c !== name);
        storageService.saveCategories(updated);
        return updated;
      });
    },
    [],
  );

  return {
    categories,
    addCategory,
    deleteCategory,
    fallbackCategory: FALLBACK_CATEGORY,
  };
}
