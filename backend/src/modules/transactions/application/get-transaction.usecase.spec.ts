import { ok, err } from '../../../shared/result';
import { AppError } from '../../../shared/errors/app-error';
import { GetTransactionUseCase } from './get-transaction.usecase';

describe('GetTransactionUseCase', () => {
  it('returns validation error for empty id', async () => {
    const uc = new GetTransactionUseCase({ findById: jest.fn(), create: jest.fn(), findByReference: jest.fn(), updateStatus: jest.fn() } as any);
    const res = await uc.execute('');
    expect(res.err).toBe(true);
  });

  it('returns transaction', async () => {
    const tx = { id: 't1' };
    const uc = new GetTransactionUseCase({ findById: jest.fn().mockResolvedValue(ok(tx)), create: jest.fn(), findByReference: jest.fn(), updateStatus: jest.fn() } as any);
    const res = await uc.execute('t1');
    expect(res.ok).toBe(true);
  });
});
