import {
  useCurrencyState,
  useCurrencyActions,
} from "../context/CurrencyContext";

export function useCurrency() {
  const state = useCurrencyState();
  const actions = useCurrencyActions();
  return { ...state, ...actions };
}
