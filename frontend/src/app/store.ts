import { configureStore } from '@reduxjs/toolkit';
import checkoutReducer, { CheckoutState, initialCheckoutState } from '../features/checkout/checkoutSlice';

const STORAGE_KEY = 'checkout_state_v1';

function loadPersistedState(): Partial<CheckoutState> | undefined {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return undefined;
    const parsed = JSON.parse(raw);
    // Never restore sensitive card data
    return {
      step: parsed.step ?? initialCheckoutState.step,
      selectedProduct: parsed.selectedProduct ?? null,
      quantity: parsed.quantity ?? 1,
      customer: parsed.customer ?? initialCheckoutState.customer,
      acceptanceToken: parsed.acceptanceToken ?? '',
      personalDataAuthUrl: parsed.personalDataAuthUrl ?? '',
      transactionResult: parsed.transactionResult ?? null,
      // scrub card
      card: { number: '', cvc: '', expMonth: parsed?.card?.expMonth || '', expYear: parsed?.card?.expYear || '', cardHolder: parsed?.card?.cardHolder || '', installments: 1 },
    };
  } catch {
    return undefined;
  }
}

const preloaded = loadPersistedState();

export const store = configureStore({
  reducer: {
    checkout: checkoutReducer,
  },
  preloadedState: preloaded ? { checkout: { ...initialCheckoutState, ...preloaded } } : undefined,
});

store.subscribe(() => {
  const state = store.getState().checkout;
  const safeToPersist = {
    step: state.step,
    selectedProduct: state.selectedProduct,
    quantity: state.quantity,
    customer: state.customer,
    acceptanceToken: state.acceptanceToken,
    personalDataAuthUrl: state.personalDataAuthUrl,
    transactionResult: state.transactionResult,
    card: {
      // persist only non-sensitive card metadata
      number: '',
      cvc: '',
      expMonth: state.card.expMonth,
      expYear: state.card.expYear,
      cardHolder: state.card.cardHolder,
      installments: state.card.installments || 1,
    },
  };
  localStorage.setItem(STORAGE_KEY, JSON.stringify(safeToPersist));
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
