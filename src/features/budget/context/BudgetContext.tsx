import { createContext, useContext, useReducer, useEffect, type Dispatch, type ReactNode } from 'react';
import { budgetReducer, type BudgetState, type BudgetAction } from './budgetReducer';
import { storageService } from '../../../shared/services/LocalStorageService';

const BudgetStateContext = createContext<BudgetState | null>(null);
const BudgetDispatchContext = createContext<Dispatch<BudgetAction> | null>(null);

export function BudgetProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(budgetReducer, {
    budgets: storageService.getBudgets(),
  });

  useEffect(() => {
    storageService.saveBudgets(state.budgets);
  }, [state.budgets]);

  return (
    <BudgetStateContext value={state}>
      <BudgetDispatchContext value={dispatch}>
        {children}
      </BudgetDispatchContext>
    </BudgetStateContext>
  );
}

export function useBudgetState() {
  const context = useContext(BudgetStateContext);
  if (!context) throw new Error('useBudgetState must be used within BudgetProvider');
  return context;
}

export function useBudgetDispatch() {
  const context = useContext(BudgetDispatchContext);
  if (!context) throw new Error('useBudgetDispatch must be used within BudgetProvider');
  return context;
}
