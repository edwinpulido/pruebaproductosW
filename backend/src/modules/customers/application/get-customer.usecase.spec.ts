import { err, ok } from '../../../shared/result';
import { AppError } from '../../../shared/errors/app-error';
import { GetCustomerUseCase } from './get-customer.usecase';

describe('GetCustomerUseCase', () => {
  it('validates id', async () => {
    const uc = new GetCustomerUseCase({ create: jest.fn(), findById: jest.fn() } as any);
    const res = await uc.execute('');
    expect(res.err).toBe(true);
  });
  it('returns customer', async () => {
    const uc = new GetCustomerUseCase({ create: jest.fn(), findById: jest.fn().mockResolvedValue(ok({ id: 'c1' })) } as any);
    const res = await uc.execute('c1');
    expect(res.ok).toBe(true);
  });
});
