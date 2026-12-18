import { Inject, Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { randomUUID } from 'crypto';
import { AppError } from '../../../shared/errors/app-error';
import { AsyncResult, Result, err, ok } from '../../../shared/result';
import { CreateCustomerUseCase } from '../../customers/application/create-customer.usecase';
import { CreateDeliveryUseCase } from '../../deliveries/application/create-delivery.usecase';
import { PAYMENT_GATEWAY, PaymentGatewayPort } from '../../payments/domain/payment.gateway.port';
import { PRODUCT_REPOSITORY, ProductRepositoryPort } from '../../products/domain/product.repository.port';
import { Transaction } from '../domain/transaction.entity';
import { TRANSACTION_REPOSITORY, TransactionRepositoryPort } from '../domain/transaction.repository.port';

export interface CheckoutCardInput {
  number: string;
  cvc: string;
  expMonth: string;
  expYear: string;
  cardHolder: string;
  installments?: number;
}

export interface CheckoutCustomerInput {
  name: string;
  email: string;
  phone: string;
  address: string;
  city: string;
}

export interface CreateCheckoutInput {
  productId: string;
  quantity: number;
  customer: CheckoutCustomerInput;
  card: CheckoutCardInput;
  acceptanceToken: string;
}

export interface CheckoutResult {
  transaction: Transaction;
  delivery: { id: string; status: string; address: string; city: string } | null;
  product: { id: string; name: string; availableStock: number };
  customer: { id: string; name: string; email: string };
}

@Injectable()
export class CreateCheckoutUseCase {
  constructor(
    @Inject(PRODUCT_REPOSITORY) private readonly products: ProductRepositoryPort,
    @Inject(TRANSACTION_REPOSITORY) private readonly transactions: TransactionRepositoryPort,
    @Inject(PAYMENT_GATEWAY) private readonly payments: PaymentGatewayPort,
    private readonly createCustomer: CreateCustomerUseCase,
    private readonly createDelivery: CreateDeliveryUseCase,
    private readonly config: ConfigService,
  ) {}

  async execute(input: CreateCheckoutInput): AsyncResult<CheckoutResult, AppError> {
    const validation = this.validate(input);
    if (validation.err) return err(validation.error);

    const quantity = input.quantity || 1;
    const productResult = await this.products.findById(input.productId);
    if (productResult.err) return err(productResult.error);
    const product = productResult.value;

    if (product.stock.available < quantity) {
      return err(AppError.insufficientStock('Insufficient stock available', {
        available: product.stock.available,
        requested: quantity,
      }));
    }

    const baseFee = Number(this.config.get<string>('BASE_FEE_IN_CENTS', '150000'));
    const deliveryFee = Number(this.config.get<string>('DELIVERY_FEE_IN_CENTS', '120000'));
    const productAmount = product.priceInCents * quantity;
    const total = productAmount + baseFee + deliveryFee;
    const reference = `ORD-${Date.now()}-${randomUUID().slice(0, 8)}`;

    const customerResult = await this.createCustomer.execute(input.customer);
    if (customerResult.err) return err(customerResult.error);
    const customer = customerResult.value;

    const txResult = await this.transactions.create({
      reference,
      customerId: customer.id,
      productId: product.id,
      quantity,
      productAmountInCents: productAmount,
      baseFeeInCents: baseFee,
      deliveryFeeInCents: deliveryFee,
      totalInCents: total,
    });
    if (txResult.err) return err(txResult.error);
    const tx = txResult.value;

    const tokenResult = await this.payments.tokenizeCard({
      cardNumber: input.card.number,
      cvc: input.card.cvc,
      expMonth: input.card.expMonth,
      expYear: input.card.expYear,
      cardHolder: input.card.cardHolder,
    });
    if (tokenResult.err) {
      await this.transactions.updateStatus({ id: tx.id, status: 'ERROR', lastError: tokenResult.error.message });
      return err(tokenResult.error);
    }

    const gatewayResult = await this.payments.createCardTransaction({
      amountInCents: total,
      currency: 'COP',
      customerEmail: customer.email,
      reference,
      acceptanceToken: input.acceptanceToken,
      cardToken: tokenResult.value,
      installments: input.card.installments || 1,
    });
    if (gatewayResult.err) {
      await this.transactions.updateStatus({ id: tx.id, status: 'ERROR', lastError: gatewayResult.error.message });
      return err(gatewayResult.error);
    }

    let gatewayTx = gatewayResult.value;
    // The provider may return PENDING; poll briefly for a final status.
    gatewayTx = await this.resolveFinalStatus(gatewayTx.id, gatewayTx);

    const finalStatus = gatewayTx.status === 'APPROVED' ? 'APPROVED'
      : gatewayTx.status === 'DECLINED' ? 'DECLINED'
      : gatewayTx.status === 'VOIDED' ? 'VOIDED'
      : gatewayTx.status === 'PENDING' ? 'PENDING'
      : 'ERROR';

    const updatedResult = await this.transactions.updateStatus({
      id: tx.id,
      status: finalStatus,
      providerTransactionId: gatewayTx.id,
      lastError: finalStatus === 'APPROVED' || finalStatus === 'PENDING' ? null : `Payment ${finalStatus.toLowerCase()}`,
    });
    const finalTx = updatedResult.ok ? updatedResult.value : { ...tx, status: finalStatus, providerTransactionId: gatewayTx.id };

    let delivery: CheckoutResult['delivery'] = null;
    let availableStock = product.stock.available;

    if (finalStatus === 'APPROVED') {
      const stockResult = await this.products.decrementStock(product.id, quantity);
      if (stockResult.ok) {
        availableStock = stockResult.value.stock.available;
      } else {
        // Payment approved but stock update failed - record error but don't lose the payment result.
        await this.transactions.updateStatus({
          id: tx.id,
          status: 'APPROVED',
          providerTransactionId: gatewayTx.id,
          lastError: `Payment approved but stock update failed: ${stockResult.error.message}`,
        });
      }

      const deliveryResult = await this.createDelivery.execute({
        transactionId: tx.id,
        customerId: customer.id,
        address: input.customer.address,
        city: input.customer.city,
      });
      if (deliveryResult.ok) {
        delivery = {
          id: deliveryResult.value.id,
          status: deliveryResult.value.status,
          address: deliveryResult.value.address,
          city: deliveryResult.value.city,
        };
      }
    }

    return ok({
      transaction: finalTx as Transaction,
      delivery,
      product: { id: product.id, name: product.name, availableStock },
      customer: { id: customer.id, name: customer.name, email: customer.email },
    });
  }

  private validate(input: CreateCheckoutInput): Result<true, AppError> {
    if (!input?.productId) return err(AppError.validation('productId is required'));
    if (!input?.quantity || input.quantity < 1) return err(AppError.validation('quantity must be at least 1'));
    if (!input?.acceptanceToken) return err(AppError.validation('acceptanceToken is required'));
    const c = input?.customer;
    if (!c?.name || !c?.email || !c?.phone || !c?.address || !c?.city) {
      return err(AppError.validation('Customer information is incomplete'));
    }
    const card = input?.card;
    if (!card?.number || !card?.cvc || !card?.expMonth || !card?.expYear || !card?.cardHolder) {
      return err(AppError.validation('Card information is incomplete'));
    }
    const num = card.number.replace(/\s+/g, '');
    if (!/^\d{13,19}$/.test(num)) return err(AppError.validation('Card number is invalid'));
    if (!/^\d{3,4}$/.test(card.cvc)) return err(AppError.validation('CVC is invalid'));
    if (!/^(0?[1-9]|1[0-2])$/.test(String(card.expMonth))) return err(AppError.validation('Expiration month is invalid'));
    if (!/^\d{2,4}$/.test(String(card.expYear))) return err(AppError.validation('Expiration year is invalid'));
    return ok(true as const);
  }

  private async resolveFinalStatus(gatewayId: string, initial: { id: string; status: any; reference: string }) {
    let current = initial;
    const terminal = new Set(['APPROVED', 'DECLINED', 'ERROR', 'VOIDED']);
    for (let i = 0; i < 4 && !terminal.has(current.status); i++) {
      await new Promise((r) => setTimeout(r, 1500));
      const res = await this.payments.getTransaction(gatewayId);
      if (res.ok) current = res.value;
      else break;
    }
    return current;
  }
}
