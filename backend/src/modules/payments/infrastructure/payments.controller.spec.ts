import { ok } from '../../../shared/result';
import { PaymentsController } from './payments.controller';

describe('PaymentsController', () => {
  it('returns acceptance token', async () => {
    const uc = { execute: jest.fn().mockResolvedValue(ok({ acceptanceToken: 'acc' })) };
    const controller = new PaymentsController(uc as any);
    const res = await controller.acceptanceToken();
    expect((res as any).acceptanceToken).toBe('acc');
  });
});
