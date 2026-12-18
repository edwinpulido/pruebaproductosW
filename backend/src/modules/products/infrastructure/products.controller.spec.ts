import { ok, err } from '../../../shared/result';
import { AppError } from '../../../shared/errors/app-error';
import { ProductsController } from './products.controller';

describe('ProductsController', () => {
  const product = { id: 'p1', name: 'P', description: 'd', priceInCents: 1000, imageUrl: 'x', stock: { available: 2, reserved: 0 } };
  const getProducts = { execute: jest.fn() };
  const getById = { execute: jest.fn() };
  const controller = new ProductsController(getProducts as any, getById as any);

  beforeEach(() => jest.clearAllMocks());

  it('lists products', async () => {
    getProducts.execute.mockResolvedValue(ok([product]));
    await expect(controller.list()).resolves.toHaveLength(1);
  });

  it('throws on list error', async () => {
    getProducts.execute.mockResolvedValue(err(AppError.internal('x')));
    await expect(controller.list()).rejects.toBeTruthy();
  });

  it('gets by id', async () => {
    getById.execute.mockResolvedValue(ok(product));
    await expect(controller.getById('p1')).resolves.toEqual(product);
  });
});
