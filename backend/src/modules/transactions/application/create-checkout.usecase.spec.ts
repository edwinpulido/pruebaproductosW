import { err, ok } from '../../../shared/result';
import { AppError } from '../../../shared/errors/app-error';
import { CreateCheckoutUseCase } from './create-checkout.usecase';

describe('CreateCheckoutUseCase', () => {
  const product = {
    id: 'p1', name: 'Prod', description: 'd', priceInCents: 100000, imageUrl: 'x',
    stock: { available: 5, reserved: 0 },
  };
  const customer = { id: 'c1', name: 'Ana', email: 'ana@test.com', phone: '3001234567', address: 'Calle 1', city: 'Bogota', createdAt: new Date() };
  const tx = {
    id: 't1', reference: 'ORD-1', customerId: 'c1', productId: 'p1', quantity: 1,
    productAmountInCents: 100000, baseFeeInCents: 150000, deliveryFeeInCents: 120000, totalInCents: 370000,
    status: 'PENDING', providerTransactionId: null, paymentMethod: 'CARD', lastError: null, createdAt: new Date(), updatedAt: new Date(),
  };

  let products: any;
  let transactions: any;
  let payments: any;
  let createCustomer: any;
  let createDelivery: any;
  let config: any;
  let uc: CreateCheckoutUseCase;

  const input = {
    productId: 'p1',
    quantity: 1,
    acceptanceToken: 'acc_123',
    customer: { name: 'Ana', email: 'ana@test.com', phone: '3001234567', address: 'Calle 1', city: 'Bogota' },
    card: { number: '4242424242424242', cvc: '123', expMonth: '12', expYear: '29', cardHolder: 'ANA PEREZ', installments: 1 },
  };

  beforeEach(() => {
    products = { findById: jest.fn().mockResolvedValue(ok(product)), findAll: jest.fn(), decrementStock: jest.fn().mockResolvedValue(ok({ ...product, stock: { available: 4, reserved: 0 } })) };
    transactions = {
      create: jest.fn().mockResolvedValue(ok(tx)),
      findById: jest.fn(),
      findByReference: jest.fn(),
      updateStatus: jest.fn().mockImplementation(async ({ status, providerTransactionId }: any) => ok({ ...tx, status, providerTransactionId })),
    };
    payments = {
      getAcceptanceToken: jest.fn(),
      tokenizeCard: jest.fn().mockResolvedValue(ok('tok_test_123')),
      createCardTransaction: jest.fn().mockResolvedValue(ok({ id: 'gateway_tx_1', status: 'APPROVED', reference: tx.reference })),
      getTransaction: jest.fn().mockResolvedValue(ok({ id: 'gateway_tx_1', status: 'APPROVED', reference: tx.reference })),
    };
    createCustomer = { execute: jest.fn().mockResolvedValue(ok(customer)) };
    createDelivery = { execute: jest.fn().mockResolvedValue(ok({ id: 'd1', transactionId: 't1', customerId: 'c1', address: 'Calle 1', city: 'Bogota', status: 'ASSIGNED', createdAt: new Date(), updatedAt: new Date() })) };
    config = { get: jest.fn((k: string, d: string) => ({ BASE_FEE_IN_CENTS: '150000', DELIVERY_FEE_IN_CENTS: '120000' }[k] ?? d)) };
    uc = new CreateCheckoutUseCase(products, transactions, payments, createCustomer, createDelivery, config);
  });

  it('completes checkout successfully when payment is approved', async () => {
    const res = await uc.execute(input);
    expect(res.ok).toBe(true);
    if (res.ok) {
      expect(res.value.transaction.status).toBe('APPROVED');
      expect(res.value.delivery).not.toBeNull();
      expect(res.value.product.availableStock).toBe(4);
    }
    expect(transactions.create).toHaveBeenCalledWith(expect.objectContaining({ totalInCents: 370000, productId: 'p1', customerId: 'c1' }));
    expect(products.decrementStock).toHaveBeenCalledWith('p1', 1);
    expect(createDelivery.execute).toHaveBeenCalled();
  });

  it('returns validation error for bad card number', async () => {
    const res = await uc.execute({ ...input, card: { ...input.card, number: '123' } });
    expect(res.err).toBe(true);
    if (res.err) expect(res.error.code).toBe('VALIDATION_ERROR');
  });

  it('returns insufficient stock error', async () => {
    products.findById.mockResolvedValue(ok({ ...product, stock: { available: 0, reserved: 0 } }));
    const res = await uc.execute(input);
    expect(res.err).toBe(true);
    if (res.err) expect(res.error.code).toBe('INSUFFICIENT_STOCK');
  });

  it('marks transaction as error when tokenization fails', async () => {
    payments.tokenizeCard.mockResolvedValue(err(AppError.payment('bad card')));
    const res = await uc.execute(input);
    expect(res.err).toBe(true);
    expect(transactions.updateStatus).toHaveBeenCalledWith(expect.objectContaining({ id: 't1', status: 'ERROR' }));
  });

  it('returns declined result when gateway declines', async () => {
    payments.createCardTransaction.mockResolvedValue(ok({ id: 'gateway_tx_2', status: 'DECLINED', reference: tx.reference }));
    const res = await uc.execute(input);
    expect(res.ok).toBe(true);
    if (res.ok) {
      expect(res.value.transaction.status).toBe('DECLINED');
      expect(res.value.delivery).toBeNull();
    }
    expect(products.decrementStock).not.toHaveBeenCalled();
  });
});
