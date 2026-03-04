import { createContext, useContext, useReducer, useEffect, type Dispatch, type ReactNode } from 'react';
import { expenseReducer, type ExpenseState, type ExpenseAction } from './expenseReducer';
import { storageService } from '../../../shared/services/LocalStorageService';

const ExpenseStateContext = createContext<ExpenseState | null>(null);
const ExpenseDispatchContext = createContext<Dispatch<ExpenseAction> | null>(null);

export function ExpenseProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(expenseReducer, {
    expenses: storageService.getExpenses(),
  });

  // Sync to localStorage on state changes
  useEffect(() => {
    storageService.saveExpenses(state.expenses);
  }, [state.expenses]);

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
  if (!context) throw new Error('useExpenseState must be used within ExpenseProvider');
  return context;
}

export function useExpenseDispatch() {
  const context = useContext(ExpenseDispatchContext);
  if (!context) throw new Error('useExpenseDispatch must be used within ExpenseProvider');
  return context;
}
