import { ok } from '../../../shared/result';
import { StockController } from './stock.controller';

describe('StockController', () => {
  const product = { id: 'p1', name: 'P', description: 'd', priceInCents: 1000, imageUrl: 'x', stock: { available: 2, reserved: 0 } };
  const getProducts = { execute: jest.fn().mockResolvedValue(ok([product])) };
  const getById = { execute: jest.fn().mockResolvedValue(ok(product)) };
  const controller = new StockController(getProducts as any, getById as any);

  it('lists stock', async () => {
    const res = await controller.list();
    expect(res[0]).toEqual(expect.objectContaining({ productId: 'p1', available: 2 }));
  });

  it('gets stock by product', async () => {
    const res = await controller.getByProduct('p1');
    expect(res.productId).toBe('p1');
  });
});
