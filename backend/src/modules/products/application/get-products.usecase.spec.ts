import { ok } from '../../../shared/result';
import { GetProductsUseCase } from './get-products.usecase';

describe('GetProductsUseCase', () => {
  it('returns products from repository', async () => {
    const repo = {
      findAll: jest.fn().mockResolvedValue(ok([{ id: 'p1', name: 'P', description: 'd', priceInCents: 1000, imageUrl: 'x', stock: { available: 2, reserved: 0 } }])),
      findById: jest.fn(),
      decrementStock: jest.fn(),
    };
    const uc = new GetProductsUseCase(repo as any);
    const res = await uc.execute();
    expect(res.ok).toBe(true);
    if (res.ok) expect(res.value).toHaveLength(1);
    expect(repo.findAll).toHaveBeenCalled();
  });
});
