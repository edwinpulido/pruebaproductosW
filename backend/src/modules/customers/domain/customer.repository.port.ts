import { AppError } from '../../../shared/errors/app-error';
import { AsyncResult } from '../../../shared/result';
import { CreateCustomerInput, Customer } from './customer.entity';

export const CUSTOMER_REPOSITORY = Symbol('CUSTOMER_REPOSITORY');

export interface CustomerRepositoryPort {
  create(input: CreateCustomerInput): AsyncResult<Customer, AppError>;
  findById(id: string): AsyncResult<Customer, AppError>;
}
