import { Inject, Injectable } from '@nestjs/common';
import { AppError } from '../../../shared/errors/app-error';
import { AsyncResult, err } from '../../../shared/result';
import { Delivery } from '../domain/delivery.entity';
import { DELIVERY_REPOSITORY, DeliveryRepositoryPort } from '../domain/delivery.repository.port';

@Injectable()
export class GetDeliveryUseCase {
  constructor(
    @Inject(DELIVERY_REPOSITORY)
    private readonly deliveryRepository: DeliveryRepositoryPort,
  ) {}

  async executeById(id: string): AsyncResult<Delivery, AppError> {
    if (!id) return err(AppError.validation('Delivery id is required'));
    return this.deliveryRepository.findById(id);
  }

  async executeByTransaction(transactionId: string): AsyncResult<Delivery, AppError> {
    if (!transactionId) return err(AppError.validation('Transaction id is required'));
    return this.deliveryRepository.findByTransactionId(transactionId);
  }
}
