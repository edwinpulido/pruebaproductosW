import { ok } from '../../../shared/result';
import { GetAcceptanceTokenUseCase } from './get-acceptance-token.usecase';

describe('GetAcceptanceTokenUseCase', () => {
  it('returns acceptance token from gateway', async () => {
    const gateway = { getAcceptanceToken: jest.fn().mockResolvedValue(ok({ acceptanceToken: 'acc_1', personalDataAuthUrl: 'url' })) };
    const uc = new GetAcceptanceTokenUseCase(gateway as any);
    const res = await uc.execute();
    expect(res.ok).toBe(true);
    if (res.ok) expect(res.value.acceptanceToken).toBe('acc_1');
  });
});
