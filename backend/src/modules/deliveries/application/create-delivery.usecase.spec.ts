import { ok } from '../../../shared/result';
import { CreateDeliveryUseCase } from './create-delivery.usecase';

describe('CreateDeliveryUseCase', () => {
  it('validates required fields', async () => {
    const uc = new CreateDeliveryUseCase({ create: jest.fn(), findByTransactionId: jest.fn(), findById: jest.fn() } as any);
    const res = await uc.execute({ transactionId: '', customerId: 'c', address: 'a', city: 'b' });
    expect(res.err).toBe(true);
  });

  it('creates delivery', async () => {
    const repo = { create: jest.fn().mockResolvedValue(ok({ id: 'd1' })), findByTransactionId: jest.fn(), findById: jest.fn() };
    const uc = new CreateDeliveryUseCase(repo as any);
    const res = await uc.execute({ transactionId: 't1', customerId: 'c1', address: 'Calle 1', city: 'Bogota' });
    expect(res.ok).toBe(true);
    expect(repo.create).toHaveBeenCalled();
  });
});
