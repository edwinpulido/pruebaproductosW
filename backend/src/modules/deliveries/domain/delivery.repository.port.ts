import { AppError } from '../../../shared/errors/app-error';
import { AsyncResult } from '../../../shared/result';
import { CreateDeliveryInput, Delivery } from './delivery.entity';

export const DELIVERY_REPOSITORY = Symbol('DELIVERY_REPOSITORY');

export interface DeliveryRepositoryPort {
  create(input: CreateDeliveryInput): AsyncResult<Delivery, AppError>;
  findByTransactionId(transactionId: string): AsyncResult<Delivery, AppError>;
  findById(id: string): AsyncResult<Delivery, AppError>;
}
