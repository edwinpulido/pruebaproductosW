import { ok } from '../../../shared/result';
import { CreateCustomerUseCase } from './create-customer.usecase';

describe('CreateCustomerUseCase', () => {
  const repo = { create: jest.fn(), findById: jest.fn() };
  const uc = new CreateCustomerUseCase(repo as any);

  beforeEach(() => jest.clearAllMocks());

  it('validates required fields', async () => {
    const res = await uc.execute({ name: '', email: 'a@b.com', phone: '1234567', address: 'Calle 1', city: 'Bogota' });
    expect(res.err).toBe(true);
  });

  it('validates email format', async () => {
    const res = await uc.execute({ name: 'Ana', email: 'bad', phone: '1234567', address: 'Calle 1', city: 'Bogota' });
    expect(res.err).toBe(true);
  });

  it('creates customer when input is valid', async () => {
    repo.create.mockResolvedValue(ok({ id: 'c1', name: 'Ana', email: 'ana@test.com', phone: '3001234567', address: 'Calle 1', city: 'Bogota', createdAt: new Date() }));
    const res = await uc.execute({ name: ' Ana ', email: 'ANA@TEST.COM', phone: '3001234567', address: 'Calle 1', city: 'Bogota' });
    expect(res.ok).toBe(true);
    expect(repo.create).toHaveBeenCalledWith(expect.objectContaining({ email: 'ana@test.com', name: 'Ana' }));
  });
});
