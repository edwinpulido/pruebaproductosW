export type TransactionStatus = 'PENDING' | 'APPROVED' | 'DECLINED' | 'ERROR' | 'VOIDED';

export interface Transaction {
  id: string;
  reference: string;
  customerId: string;
  productId: string;
  quantity: number;
  productAmountInCents: number;
  baseFeeInCents: number;
  deliveryFeeInCents: number;
  totalInCents: number;
  status: TransactionStatus;
  providerTransactionId: string | null;
  paymentMethod: string;
  lastError: string | null;
  createdAt: Date;
  updatedAt: Date;
}

export interface CreateTransactionInput {
  reference: string;
  customerId: string;
  productId: string;
  quantity: number;
  productAmountInCents: number;
  baseFeeInCents: number;
  deliveryFeeInCents: number;
  totalInCents: number;
}

export interface UpdateTransactionStatusInput {
  id: string;
  status: TransactionStatus;
  providerTransactionId?: string | null;
  lastError?: string | null;
}
