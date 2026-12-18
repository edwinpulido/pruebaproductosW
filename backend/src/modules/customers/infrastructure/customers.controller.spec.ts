import { ok } from '../../../shared/result';
import { CustomersController } from './customers.controller';

describe('CustomersController', () => {
  const createCustomer = { execute: jest.fn().mockResolvedValue(ok({ id: 'c1' })) };
  const getCustomer = { execute: jest.fn().mockResolvedValue(ok({ id: 'c1' })) };
  const controller = new CustomersController(createCustomer as any, getCustomer as any);

  it('creates customer', async () => {
    const res = await controller.create({} as any);
    expect((res as any).id).toBe('c1');
  });

  it('gets customer', async () => {
    const res = await controller.getById('c1');
    expect((res as any).id).toBe('c1');
  });
});
