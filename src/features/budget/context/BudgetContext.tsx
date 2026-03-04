import {
  createContext,
  useCallback,
  useContext,
  useReducer,
  type Dispatch,
  type ReactNode,
} from "react";
import {
  budgetReducer,
  type BudgetState,
  type BudgetAction,
} from "./budgetReducer";
import { storageService } from "../../../shared/services/LocalStorageService";
import { useDebouncedStorage } from "../../../shared/hooks/useDebouncedStorage";

const BudgetStateContext = createContext<BudgetState | null>(null);
const BudgetDispatchContext = createContext<Dispatch<BudgetAction> | null>(
  null,
);

export function BudgetProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(budgetReducer, {
    budgets: storageService.getBudgets(),
  });

  const saveBudgets = useCallback(
    (budgets: BudgetState["budgets"]) => storageService.saveBudgets(budgets),
    [],
  );
  useDebouncedStorage("budgets", saveBudgets, state.budgets);

  return (
    <BudgetStateContext value={state}>
      <BudgetDispatchContext value={dispatch}>{children}</BudgetDispatchContext>
    </BudgetStateContext>
  );
}

export function useBudgetState() {
  const context = useContext(BudgetStateContext);
  if (!context)
    throw new Error("useBudgetState must be used within BudgetProvider");
  return context;
}

export function useBudgetDispatch() {
  const context = useContext(BudgetDispatchContext);
  if (!context)
    throw new Error("useBudgetDispatch must be used within BudgetProvider");
  return context;
}
