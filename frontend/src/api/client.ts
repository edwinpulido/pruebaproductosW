import axios from 'axios';
import { API_BASE_URL } from './config';

export const api = axios.create({
  baseURL: API_BASE_URL,
  headers: { 'Content-Type': 'application/json' },
  timeout: 30000,
});

export interface Product {
  id: string;
  name: string;
  description: string;
  priceInCents: number;
  imageUrl: string;
  stock: { available: number; reserved: number };
}

export interface CustomerInput {
  name: string;
  email: string;
  phone: string;
  address: string;
  city: string;
}

export interface CardInput {
  number: string;
  cvc: string;
  expMonth: string;
  expYear: string;
  cardHolder: string;
  installments?: number;
}

export interface CheckoutPayload {
  productId: string;
  quantity: number;
  acceptanceToken: string;
  customer: CustomerInput;
  card: CardInput;
}

export interface CheckoutResponse {
  transaction: {
    id: string;
    reference: string;
    status: 'PENDING' | 'APPROVED' | 'DECLINED' | 'ERROR' | 'VOIDED';
    totalInCents: number;
    productAmountInCents: number;
    baseFeeInCents: number;
    deliveryFeeInCents: number;
    providerTransactionId: string | null;
  };
  delivery: { id: string; status: string; address: string; city: string } | null;
  product: { id: string; name: string; availableStock: number };
  customer: { id: string; name: string; email: string };
}

export const fetchProducts = async (): Promise<Product[]> => {
  const { data } = await api.get<Product[]>('/products');
  return data;
};

export const fetchProductById = async (id: string): Promise<Product> => {
  const { data } = await api.get<Product>(`/products/${id}`);
  return data;
};

export const fetchAcceptanceToken = async (): Promise<{ acceptanceToken: string; personalDataAuthUrl: string }> => {
  const { data } = await api.get('/payments/acceptance-token');
  return data;
};

export const createCheckout = async (payload: CheckoutPayload): Promise<CheckoutResponse> => {
  const { data } = await api.post<CheckoutResponse>('/transactions/checkout', payload);
  return data;
};

export const fetchTransaction = async (id: string) => {
  const { data } = await api.get(`/transactions/${id}`);
  return data;
};
