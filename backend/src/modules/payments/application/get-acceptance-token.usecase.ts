import { Inject, Injectable } from '@nestjs/common';
import { AppError } from '../../../shared/errors/app-error';
import { AsyncResult } from '../../../shared/result';
import { PAYMENT_GATEWAY, PaymentGatewayPort } from '../domain/payment.gateway.port';

@Injectable()
export class GetAcceptanceTokenUseCase {
  constructor(@Inject(PAYMENT_GATEWAY) private readonly payments: PaymentGatewayPort) {}

  execute(): AsyncResult<{ acceptanceToken: string; personalDataAuthUrl: string }, AppError> {
    return this.payments.getAcceptanceToken();
  }
}
