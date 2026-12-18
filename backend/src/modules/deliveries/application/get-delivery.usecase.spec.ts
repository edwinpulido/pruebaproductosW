import { ok } from '../../../shared/result';
import { GetDeliveryUseCase } from './get-delivery.usecase';

describe('GetDeliveryUseCase', () => {
  const repo = { create: jest.fn(), findByTransactionId: jest.fn().mockResolvedValue(ok({ id: 'd1' })), findById: jest.fn().mockResolvedValue(ok({ id: 'd1' })) };
  const uc = new GetDeliveryUseCase(repo as any);

  it('gets by id', async () => {
    const res = await uc.executeById('d1');
    expect(res.ok).toBe(true);
  });
  it('validates missing id', async () => {
    const res = await uc.executeById('');
    expect(res.err).toBe(true);
  });
  it('gets by transaction', async () => {
    const res = await uc.executeByTransaction('t1');
    expect(res.ok).toBe(true);
  });
});
