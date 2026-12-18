import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { GetAcceptanceTokenUseCase } from './application/get-acceptance-token.usecase';
import { PAYMENT_GATEWAY } from './domain/payment.gateway.port';
import { PaymentsController } from './infrastructure/payments.controller';
import { SandboxPaymentGateway } from './infrastructure/sandbox-payment.gateway';

@Module({
  imports: [ConfigModule],
  controllers: [PaymentsController],
  providers: [
    GetAcceptanceTokenUseCase,
    { provide: PAYMENT_GATEWAY, useClass: SandboxPaymentGateway },
  ],
  exports: [PAYMENT_GATEWAY, GetAcceptanceTokenUseCase],
})
export class PaymentsModule {}
