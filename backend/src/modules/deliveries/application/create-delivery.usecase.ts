import { Inject, Injectable } from '@nestjs/common';
import { AppError } from '../../../shared/errors/app-error';
import { AsyncResult, err } from '../../../shared/result';
import { CreateDeliveryInput, Delivery } from '../domain/delivery.entity';
import { DELIVERY_REPOSITORY, DeliveryRepositoryPort } from '../domain/delivery.repository.port';

@Injectable()
export class CreateDeliveryUseCase {
  constructor(
    @Inject(DELIVERY_REPOSITORY)
    private readonly deliveryRepository: DeliveryRepositoryPort,
  ) {}

  async execute(input: CreateDeliveryInput): AsyncResult<Delivery, AppError> {
    if (!input.transactionId || !input.customerId || !input.address || !input.city) {
      return err(AppError.validation('transactionId, customerId, address and city are required'));
    }
    return this.deliveryRepository.create({
      transactionId: input.transactionId,
      customerId: input.customerId,
      address: input.address.trim(),
      city: input.city.trim(),
    });
  }
}
