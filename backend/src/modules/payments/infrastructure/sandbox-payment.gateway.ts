import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import axios from 'axios';
import { createHash } from 'crypto';
import { AppError } from '../../../shared/errors/app-error';
import { AsyncResult, err, ok } from '../../../shared/result';
import {
  CardPaymentInput,
  CreateGatewayTransactionInput,
  GatewayTransaction,
  PaymentGatewayPort,
} from '../domain/payment.gateway.port';

@Injectable()
export class SandboxPaymentGateway implements PaymentGatewayPort {
  private readonly baseUrl: string;
  private readonly publicKey: string;
  private readonly privateKey: string;
  private readonly integritySecret: string;

  constructor(private readonly config: ConfigService) {
    this.baseUrl = this.config.get<string>('PAYMENT_API_BASE_URL', process.env.PAYMENT_API_BASE_URL || '');
    this.publicKey = this.config.get<string>('PAYMENT_PUBLIC_KEY', '');
    this.privateKey = this.config.get<string>('PAYMENT_PRIVATE_KEY', '');
    this.integritySecret = this.config.get<string>('PAYMENT_INTEGRITY_SECRET', '');
  }

  async getAcceptanceToken(): AsyncResult<{ acceptanceToken: string; personalDataAuthUrl: string }, AppError> {
    try {
      const res = await axios.get(`${this.baseUrl}/merchants/${this.publicKey}`);
      const data = res.data?.data;
      const acceptanceToken = data?.presigned_acceptance?.acceptance_token;
      const personalDataAuthUrl = data?.presigned_personal_data_auth?.acceptance_token;
      if (!acceptanceToken) {
        return err(AppError.payment('Could not obtain acceptance token from payment provider'));
      }
      return ok({ acceptanceToken, personalDataAuthUrl: personalDataAuthUrl || '' });
    } catch (e: any) {
      return err(AppError.payment('Failed to fetch acceptance token', e?.response?.data || e?.message));
    }
  }

  async tokenizeCard(card: CardPaymentInput): AsyncResult<string, AppError> {
    try {
      const res = await axios.post(
        `${this.baseUrl}/tokens/cards`,
        {
          number: card.cardNumber.replace(/\s+/g, ''),
          cvc: card.cvc,
          exp_month: card.expMonth,
          exp_year: card.expYear,
          card_holder: card.cardHolder,
        },
        { headers: { Authorization: `Bearer ${this.publicKey}` } },
      );
      const token = res.data?.data?.id;
      if (!token) return err(AppError.payment('Card tokenization failed'));
      return ok(token);
    } catch (e: any) {
      const msg = e?.response?.data?.error?.messages || e?.response?.data || e?.message;
      return err(AppError.payment('Card tokenization failed', msg));
    }
  }

  async createCardTransaction(input: CreateGatewayTransactionInput): AsyncResult<GatewayTransaction, AppError> {
    try {
      const signature = this.buildSignature(input.reference, input.amountInCents, input.currency);
      const res = await axios.post(
        `${this.baseUrl}/transactions`,
        {
          acceptance_token: input.acceptanceToken,
          amount_in_cents: input.amountInCents,
          currency: input.currency,
          customer_email: input.customerEmail,
          reference: input.reference,
          signature,
          payment_method: {
            type: 'CARD',
            token: input.cardToken,
            installments: input.installments || 1,
          },
        },
        { headers: { Authorization: `Bearer ${this.privateKey}` } },
      );
      const data = res.data?.data;
      if (!data?.id) return err(AppError.payment('Payment provider did not return a transaction id', res.data));
      return ok(this.mapTransaction(data));
    } catch (e: any) {
      const msg = e?.response?.data?.error || e?.response?.data || e?.message;
      return err(AppError.payment('Failed to create payment transaction', msg));
    }
  }

  async getTransaction(transactionId: string): AsyncResult<GatewayTransaction, AppError> {
    try {
      const res = await axios.get(`${this.baseUrl}/transactions/${transactionId}`);
      const data = res.data?.data;
      if (!data?.id) return err(AppError.payment('Transaction not found in payment provider'));
      return ok(this.mapTransaction(data));
    } catch (e: any) {
      return err(AppError.payment('Failed to fetch payment transaction', e?.response?.data || e?.message));
    }
  }

  private buildSignature(reference: string, amountInCents: number, currency: string): string {
    const raw = `${reference}${amountInCents}${currency}${this.integritySecret}`;
    return createHash('sha256').update(raw).digest('hex');
  }

  private mapTransaction(data: any): GatewayTransaction {
    const status = String(data.status || 'ERROR').toUpperCase();
    const allowed = ['PENDING', 'APPROVED', 'DECLINED', 'ERROR', 'VOIDED'] as const;
    const safeStatus = (allowed.includes(status as any) ? status : 'ERROR') as GatewayTransaction['status'];
    return {
      id: data.id,
      status: safeStatus,
      reference: data.reference,
    };
  }
}
