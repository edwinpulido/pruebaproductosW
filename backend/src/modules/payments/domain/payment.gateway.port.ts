import { AppError } from '../../../shared/errors/app-error';
import { AsyncResult } from '../../../shared/result';

export const PAYMENT_GATEWAY = Symbol('PAYMENT_GATEWAY');

export interface CardPaymentInput {
  cardNumber: string;
  cvc: string;
  expMonth: string;
  expYear: string;
  cardHolder: string;
}

export interface CreateGatewayTransactionInput {
  amountInCents: number;
  currency: string;
  customerEmail: string;
  reference: string;
  acceptanceToken: string;
  cardToken: string;
  installments: number;
}

export interface GatewayTransaction {
  id: string;
  status: 'PENDING' | 'APPROVED' | 'DECLINED' | 'ERROR' | 'VOIDED';
  reference: string;
}

export interface PaymentGatewayPort {
  getAcceptanceToken(): AsyncResult<{ acceptanceToken: string; personalDataAuthUrl: string }, AppError>;
  tokenizeCard(card: CardPaymentInput): AsyncResult<string, AppError>;
  createCardTransaction(input: CreateGatewayTransactionInput): AsyncResult<GatewayTransaction, AppError>;
  getTransaction(transactionId: string): AsyncResult<GatewayTransaction, AppError>;
}
