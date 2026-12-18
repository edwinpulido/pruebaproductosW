import { Module } from '@nestjs/common';
import { CreateDeliveryUseCase } from './application/create-delivery.usecase';
import { GetDeliveryUseCase } from './application/get-delivery.usecase';
import { DELIVERY_REPOSITORY } from './domain/delivery.repository.port';
import { DeliveriesController } from './infrastructure/deliveries.controller';
import { PrismaDeliveryRepository } from './infrastructure/prisma-delivery.repository';

@Module({
  controllers: [DeliveriesController],
  providers: [
    CreateDeliveryUseCase,
    GetDeliveryUseCase,
    { provide: DELIVERY_REPOSITORY, useClass: PrismaDeliveryRepository },
  ],
  exports: [DELIVERY_REPOSITORY, CreateDeliveryUseCase, GetDeliveryUseCase],
})
export class DeliveriesModule {}
