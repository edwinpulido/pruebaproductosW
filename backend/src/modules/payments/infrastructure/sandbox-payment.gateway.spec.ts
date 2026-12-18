import axios from 'axios';
import { ConfigService } from '@nestjs/config';
import { SandboxPaymentGateway } from './sandbox-payment.gateway';

jest.mock('axios');
const mockedAxios = axios as jest.Mocked<typeof axios>;

describe('SandboxPaymentGateway', () => {
  const configValues: Record<string, string> = {
    PAYMENT_API_BASE_URL: 'https://payments.example.test/v1',
    PAYMENT_PUBLIC_KEY: 'pub_test',
    PAYMENT_PRIVATE_KEY: 'prv_test',
    PAYMENT_INTEGRITY_SECRET: 'secret_test',
  };
  const config = { get: jest.fn((key: string, fallback?: string) => configValues[key] ?? fallback) } as unknown as ConfigService;
  let gateway: SandboxPaymentGateway;

  beforeEach(() => {
    jest.clearAllMocks();
    gateway = new SandboxPaymentGateway(config);
  });

  it('gets the acceptance token', async () => {
    mockedAxios.get.mockResolvedValue({
      data: { data: { presigned_acceptance: { acceptance_token: 'accept' }, presigned_personal_data_auth: { acceptance_token: 'personal' } } },
    } as any);
    const result = await gateway.getAcceptanceToken();
    expect(result.ok).toBe(true);
    if (result.ok) expect(result.value).toEqual({ acceptanceToken: 'accept', personalDataAuthUrl: 'personal' });
  });

  it('tokenizes a card', async () => {
    mockedAxios.post.mockResolvedValue({ data: { data: { id: 'tok_1' } } } as any);
    const result = await gateway.tokenizeCard({
      cardNumber: '4242 4242', cvc: '123', expMonth: '12', expYear: '29', cardHolder: 'Ana Perez',
    });
    expect(result.ok).toBe(true);
    if (result.ok) expect(result.value).toBe('tok_1');
  });

  it('creates a card transaction with a signature', async () => {
    mockedAxios.post.mockResolvedValue({
      data: { data: { id: 'gateway_tx_1', status: 'APPROVED', reference: 'ref-1' } },
    } as any);
    const result = await gateway.createCardTransaction({
      reference: 'ref-1', amountInCents: 1000, currency: 'COP', customerEmail: 'ana@example.com',
      acceptanceToken: 'accept', cardToken: 'tok_1', installments: 1,
    });
    expect(result.ok).toBe(true);
    if (result.ok) expect(result.value).toEqual({ id: 'gateway_tx_1', status: 'APPROVED', reference: 'ref-1' });
  });

  it('maps an unknown status to ERROR', async () => {
    mockedAxios.get.mockResolvedValue({ data: { data: { id: 'gateway_tx_2', status: 'WEIRD', reference: 'ref-2' } } } as any);
    const result = await gateway.getTransaction('gateway_tx_2');
    expect(result.ok).toBe(true);
    if (result.ok) expect(result.value.status).toBe('ERROR');
  });
});
