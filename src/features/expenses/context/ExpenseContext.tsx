import {
  createContext,
  useCallback,
  useContext,
  useReducer,
  useEffect,
  type Dispatch,
  type ReactNode,
} from "react";
import {
  expenseReducer,
  type ExpenseState,
  type ExpenseAction,
} from "./expenseReducer";
import { storageService } from "../../../shared/services/LocalStorageService";
import { generateRecurringInstances } from "../services/recurringService";
import { useDebouncedStorage } from "../../../shared/hooks/useDebouncedStorage";

const ExpenseStateContext = createContext<ExpenseState | null>(null);
const ExpenseDispatchContext = createContext<Dispatch<ExpenseAction> | null>(
  null,
);

function todayISO(): string {
  const d = new Date();
  const yyyy = d.getFullYear();
  const mm = String(d.getMonth() + 1).padStart(2, "0");
  const dd = String(d.getDate()).padStart(2, "0");
  return `${yyyy}-${mm}-${dd}`;
}

export function ExpenseProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(expenseReducer, {
    expenses: storageService.getExpenses(),
  });

  // Generate recurring instances on mount
  useEffect(() => {
    const generated = generateRecurringInstances(state.expenses, todayISO());
    if (generated.length > 0) {
      dispatch({ type: "ADD_EXPENSES", payload: generated });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Debounced sync to localStorage
  const saveExpenses = useCallback(
    (expenses: ExpenseState["expenses"]) =>
      storageService.saveExpenses(expenses),
    [],
  );
  useDebouncedStorage("expenses", saveExpenses, state.expenses);

  return (
    <ExpenseStateContext value={state}>
      <ExpenseDispatchContext value={dispatch}>
        {children}
      </ExpenseDispatchContext>
    </ExpenseStateContext>
  );
}

// Two separate hooks — components that only dispatch don't re-render on state changes
export function useExpenseState() {
  const context = useContext(ExpenseStateContext);
  if (!context)
    throw new Error("useExpenseState must be used within ExpenseProvider");
  return context;
}

export function useExpenseDispatch() {
  const context = useContext(ExpenseDispatchContext);
  if (!context)
    throw new Error("useExpenseDispatch must be used within ExpenseProvider");
  return context;
}
