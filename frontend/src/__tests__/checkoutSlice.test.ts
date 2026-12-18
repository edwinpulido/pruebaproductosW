import { configureStore } from '@reduxjs/toolkit';

jest.mock('../api/client', () => ({
  fetchProducts: jest.fn(),
  fetchProductById: jest.fn(),
  fetchAcceptanceToken: jest.fn(),
  createCheckout: jest.fn(),
  fetchTransaction: jest.fn(),
}));

import reducer, {
  initialCheckoutState,
  selectProduct,
  setCard,
  setCustomer,
  setQuantity,
  setStep,
  resetFlow,
  clearError,
  hydrate,
  loadProducts,
  loadAcceptanceToken,
  refreshSelectedProduct,
  submitCheckout,
} from '../features/checkout/checkoutSlice';
import * as api from '../api/client';

const mockedApi = api as jest.Mocked<typeof api>;
const product = { id: 'p1', name: 'Prod', description: 'd', priceInCents: 1000, imageUrl: 'x', stock: { available: 3, reserved: 0 } };

describe('checkoutSlice', () => {
  beforeEach(() => jest.clearAllMocks());

  test('returns initial state', () => {
    const state = reducer(undefined, { type: 'unknown' });
    expect(state.step).toBe('PRODUCT');
  });

  test('selects product and resets quantity', () => {
    const state = reducer({ ...initialCheckoutState, quantity: 5 }, selectProduct(product));
    expect(state.selectedProduct?.id).toBe('p1');
    expect(state.quantity).toBe(1);
  });

  test('sets step/customer/card/quantity/clearError/hydrate', () => {
    let state = reducer(initialCheckoutState, setStep('SUMMARY'));
    expect(state.step).toBe('SUMMARY');
    state = reducer(state, setCustomer({ name: 'Ana', email: 'a@b.com', phone: '300', address: 'Calle 1', city: 'Bogota' }));
    expect(state.customer.name).toBe('Ana');
    state = reducer(state, setCard({ number: '4111', cvc: '123', expMonth: '12', expYear: '29', cardHolder: 'ANA', installments: 1 }));
    expect(state.card.cardHolder).toBe('ANA');
    state = reducer(state, setQuantity(0));
    expect(state.quantity).toBe(1);
    state = reducer({ ...state, error: 'x' }, clearError());
    expect(state.error).toBeNull();
    state = reducer(state, hydrate({ step: 'RESULT' }));
    expect(state.step).toBe('RESULT');
    expect(state.card.number).toBe('');
  });

  test('resetFlow clears sensitive data', () => {
    const filled = {
      ...initialCheckoutState,
      step: 'RESULT' as const,
      customer: { name: 'Ana', email: 'a@b.com', phone: '300', address: 'Calle 1', city: 'Bogota' },
      card: { number: '4111111111111111', cvc: '123', expMonth: '12', expYear: '29', cardHolder: 'ANA', installments: 1 },
    };
    const state = reducer(filled, resetFlow());
    expect(state.step).toBe('PRODUCT');
    expect(state.customer.name).toBe('');
    expect(state.card.number).toBe('');
  });

  test('loadProducts thunk success/failure', async () => {
    mockedApi.fetchProducts.mockResolvedValueOnce([product] as any);
    const store = configureStore({ reducer: { checkout: reducer } });
    await store.dispatch(loadProducts());
    expect(store.getState().checkout.products).toHaveLength(1);
    expect(store.getState().checkout.selectedProduct?.id).toBe('p1');

    mockedApi.fetchProducts.mockRejectedValueOnce(new Error('fail'));
    const store2 = configureStore({ reducer: { checkout: reducer } });
    await store2.dispatch(loadProducts());
    expect(store2.getState().checkout.error).toBe('fail');
  });

  test('refreshSelectedProduct and loadAcceptanceToken', async () => {
    mockedApi.fetchProductById.mockResolvedValueOnce({ ...product, stock: { available: 9, reserved: 0 } } as any);
    mockedApi.fetchAcceptanceToken.mockResolvedValueOnce({ acceptanceToken: 'acc', personalDataAuthUrl: 'url' } as any);
    const store = configureStore({ reducer: { checkout: reducer }, preloadedState: { checkout: { ...initialCheckoutState, selectedProduct: product, products: [product] } } });
    await store.dispatch(refreshSelectedProduct('p1'));
    expect(store.getState().checkout.selectedProduct?.stock.available).toBe(9);
    await store.dispatch(loadAcceptanceToken());
    expect(store.getState().checkout.acceptanceToken).toBe('acc');
  });

  test('submitCheckout success and failure', async () => {
    const response = {
      transaction: { id: 't1', reference: 'r1', status: 'APPROVED', totalInCents: 1000, productAmountInCents: 100, baseFeeInCents: 10, deliveryFeeInCents: 10, providerTransactionId: 'w1' },
      delivery: { id: 'd1', status: 'ASSIGNED', address: 'Calle 1', city: 'Bogota' },
      product: { id: 'p1', name: 'Prod', availableStock: 2 },
      customer: { id: 'c1', name: 'Ana', email: 'a@b.com' },
    };
    mockedApi.createCheckout.mockResolvedValueOnce(response as any);
    const store = configureStore({ reducer: { checkout: reducer }, preloadedState: { checkout: { ...initialCheckoutState, selectedProduct: product, card: { number: '4111111111111111', cvc: '123', expMonth: '12', expYear: '29', cardHolder: 'ANA', installments: 1 } } } });
    await store.dispatch(submitCheckout({ productId: 'p1', quantity: 1, acceptanceToken: 'acc', customer: { name: 'Ana', email: 'a@b.com', phone: '1', address: 'C', city: 'B' }, card: { number: '4111111111111111', cvc: '123', expMonth: '12', expYear: '29', cardHolder: 'ANA', installments: 1 } }));
    const st = store.getState().checkout;
    expect(st.step).toBe('RESULT');
    expect(st.transactionResult?.transaction.status).toBe('APPROVED');
    expect(st.card.number).toBe(''); // scrubbed

    mockedApi.createCheckout.mockRejectedValueOnce({ response: { data: { message: 'Payment failed' } } });
    const store2 = configureStore({ reducer: { checkout: reducer } });
    await store2.dispatch(submitCheckout({ productId: 'p1', quantity: 1, acceptanceToken: 'acc', customer: { name: 'Ana', email: 'a@b.com', phone: '1', address: 'C', city: 'B' }, card: { number: '4111111111111111', cvc: '123', expMonth: '12', expYear: '29', cardHolder: 'ANA', installments: 1 } }));
    expect(store2.getState().checkout.error).toBe('Payment failed');
  });
});
