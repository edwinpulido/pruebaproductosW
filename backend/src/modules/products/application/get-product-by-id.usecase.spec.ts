import { err, ok } from '../../../shared/result';
import { AppError } from '../../../shared/errors/app-error';
import { GetProductByIdUseCase } from './get-product-by-id.usecase';

describe('GetProductByIdUseCase', () => {
  const product = { id: 'p1', name: 'P', description: 'd', priceInCents: 1000, imageUrl: 'x', stock: { available: 2, reserved: 0 } };

  it('returns validation error when id is empty', async () => {
    const repo = { findAll: jest.fn(), findById: jest.fn(), decrementStock: jest.fn() };
    const uc = new GetProductByIdUseCase(repo as any);
    const res = await uc.execute('');
    expect(res.err).toBe(true);
    if (res.err) expect(res.error.code).toBe('VALIDATION_ERROR');
  });

  it('returns product when found', async () => {
    const repo = { findAll: jest.fn(), findById: jest.fn().mockResolvedValue(ok(product)), decrementStock: jest.fn() };
    const uc = new GetProductByIdUseCase(repo as any);
    const res = await uc.execute('p1');
    expect(res.ok).toBe(true);
    if (res.ok) expect(res.value.id).toBe('p1');
  });

  it('propagates not found', async () => {
    const repo = { findAll: jest.fn(), findById: jest.fn().mockResolvedValue(err(AppError.notFound('no'))), decrementStock: jest.fn() };
    const uc = new GetProductByIdUseCase(repo as any);
    const res = await uc.execute('missing');
    expect(res.err).toBe(true);
  });
});
