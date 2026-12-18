import { ok } from '../../../shared/result';
import { DeliveriesController } from './deliveries.controller';

describe('DeliveriesController', () => {
  const getDelivery = { executeById: jest.fn().mockResolvedValue(ok({ id: 'd1' })), executeByTransaction: jest.fn().mockResolvedValue(ok({ id: 'd1' })) };
  const controller = new DeliveriesController(getDelivery as any);

  it('gets by id', async () => {
    const res = await controller.getById('d1');
    expect((res as any).id).toBe('d1');
  });

  it('gets by transaction', async () => {
    const res = await controller.getByTransaction('t1');
    expect((res as any).id).toBe('d1');
  });
});
