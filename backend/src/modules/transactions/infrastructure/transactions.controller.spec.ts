import { ok, err } from '../../../shared/result';
import { AppError } from '../../../shared/errors/app-error';
import { TransactionsController } from './transactions.controller';

describe('TransactionsController', () => {
  const createCheckout = { execute: jest.fn() };
  const getTransaction = { execute: jest.fn() };
  const controller = new TransactionsController(createCheckout as any, getTransaction as any);

  beforeEach(() => jest.clearAllMocks());

  it('returns checkout result', async () => {
    createCheckout.execute.mockResolvedValue(ok({ transaction: { id: 't1', status: 'APPROVED' } }));
    const res = await controller.checkout({} as any);
    expect((res as any).transaction.id).toBe('t1');
  });

  it('throws on checkout error', async () => {
    createCheckout.execute.mockResolvedValue(err(AppError.validation('bad')));
    await expect(controller.checkout({} as any)).rejects.toBeTruthy();
  });

  it('gets transaction', async () => {
    getTransaction.execute.mockResolvedValue(ok({ id: 't1' }));
    await expect(controller.getById('t1')).resolves.toEqual({ id: 't1' });
  });
});
