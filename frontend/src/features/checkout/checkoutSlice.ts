import { createAsyncThunk, createSlice, PayloadAction } from '@reduxjs/toolkit';
import {
  CardInput,
  CheckoutResponse,
  CustomerInput,
  Product,
  createCheckout,
  fetchAcceptanceToken,
  fetchProductById,
  fetchProducts,
} from '../../api/client';

export type Step = 'PRODUCT' | 'PAYMENT' | 'SUMMARY' | 'RESULT';

export interface CheckoutState {
  step: Step;
  products: Product[];
  selectedProduct: Product | null;
  quantity: number;
  customer: CustomerInput;
  card: CardInput;
  acceptanceToken: string;
  personalDataAuthUrl: string;
  transactionResult: CheckoutResponse | null;
  loading: boolean;
  error: string | null;
}

const emptyCustomer: CustomerInput = { name: '', email: '', phone: '', address: '', city: '' };
const emptyCard: CardInput = { number: '', cvc: '', expMonth: '', expYear: '', cardHolder: '', installments: 1 };

export const initialCheckoutState: CheckoutState = {
  step: 'PRODUCT',
  products: [],
  selectedProduct: null,
  quantity: 1,
  customer: emptyCustomer,
  card: emptyCard,
  acceptanceToken: '',
  personalDataAuthUrl: '',
  transactionResult: null,
  loading: false,
  error: null,
};

export const loadProducts = createAsyncThunk('checkout/loadProducts', async () => {
  return fetchProducts();
});

export const refreshSelectedProduct = createAsyncThunk('checkout/refreshSelectedProduct', async (id: string) => {
  return fetchProductById(id);
});

export const loadAcceptanceToken = createAsyncThunk('checkout/loadAcceptanceToken', async () => {
  return fetchAcceptanceToken();
});

export const submitCheckout = createAsyncThunk(
  'checkout/submit',
  async (payload: { productId: string; quantity: number; acceptanceToken: string; customer: CustomerInput; card: CardInput }, { rejectWithValue }) => {
    try {
      return await createCheckout(payload);
    } catch (e: any) {
      const msg = e?.response?.data?.message || e?.response?.data?.error || e?.message || 'Payment failed';
      return rejectWithValue(typeof msg === 'string' ? msg : JSON.stringify(msg));
    }
  },
);

const slice = createSlice({
  name: 'checkout',
  initialState: initialCheckoutState,
  reducers: {
    setStep(state, action: PayloadAction<Step>) {
      state.step = action.payload;
      state.error = null;
    },
    selectProduct(state, action: PayloadAction<Product>) {
      state.selectedProduct = action.payload;
      state.quantity = 1;
      state.transactionResult = null;
      state.error = null;
    },
    setQuantity(state, action: PayloadAction<number>) {
      state.quantity = Math.max(1, action.payload);
    },
    setCustomer(state, action: PayloadAction<CustomerInput>) {
      state.customer = action.payload;
    },
    setCard(state, action: PayloadAction<CardInput>) {
      state.card = action.payload;
    },
    clearError(state) {
      state.error = null;
    },
    resetFlow(state) {
      state.step = 'PRODUCT';
      state.quantity = 1;
      state.customer = emptyCustomer;
      state.card = emptyCard;
      state.transactionResult = null;
      state.error = null;
      state.loading = false;
      // keep products and selectedProduct; acceptance token can be reused
    },
    hydrate(state, action: PayloadAction<Partial<CheckoutState>>) {
      return { ...state, ...action.payload, loading: false, error: null, card: emptyCard };
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(loadProducts.pending, (state) => { state.loading = true; state.error = null; })
      .addCase(loadProducts.fulfilled, (state, action) => {
        state.loading = false;
        state.products = action.payload;
        if (state.selectedProduct) {
          const updated = action.payload.find((p) => p.id === state.selectedProduct?.id);
          if (updated) state.selectedProduct = updated;
        } else if (action.payload.length > 0) {
          state.selectedProduct = action.payload[0];
        }
      })
      .addCase(loadProducts.rejected, (state, action) => {
        state.loading = false;
        state.error = action.error.message || 'Could not load products';
      })
      .addCase(refreshSelectedProduct.fulfilled, (state, action) => {
        state.selectedProduct = action.payload;
        const idx = state.products.findIndex((p) => p.id === action.payload.id);
        if (idx >= 0) state.products[idx] = action.payload;
      })
      .addCase(loadAcceptanceToken.fulfilled, (state, action) => {
        state.acceptanceToken = action.payload.acceptanceToken;
        state.personalDataAuthUrl = action.payload.personalDataAuthUrl;
      })
      .addCase(submitCheckout.pending, (state) => { state.loading = true; state.error = null; })
      .addCase(submitCheckout.fulfilled, (state, action) => {
        state.loading = false;
        state.transactionResult = action.payload;
        state.step = 'RESULT';
        state.card = { ...state.card, number: '', cvc: '' }; // scrub sensitive data
        if (state.selectedProduct && action.payload.product?.id === state.selectedProduct.id) {
          state.selectedProduct = {
            ...state.selectedProduct,
            stock: { ...state.selectedProduct.stock, available: action.payload.product.availableStock },
          };
        }
      })
      .addCase(submitCheckout.rejected, (state, action) => {
        state.loading = false;
        state.error = (action.payload as string) || action.error.message || 'Payment failed';
      });
  },
});

export const { setStep, selectProduct, setQuantity, setCustomer, setCard, clearError, resetFlow, hydrate } = slice.actions;
export default slice.reducer;
