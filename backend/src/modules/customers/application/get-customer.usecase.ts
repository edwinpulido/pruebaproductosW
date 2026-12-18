import { Inject, Injectable } from '@nestjs/common';
import { AppError } from '../../../shared/errors/app-error';
import { AsyncResult, err } from '../../../shared/result';
import { Customer } from '../domain/customer.entity';
import { CUSTOMER_REPOSITORY, CustomerRepositoryPort } from '../domain/customer.repository.port';

@Injectable()
export class GetCustomerUseCase {
  constructor(
    @Inject(CUSTOMER_REPOSITORY)
    private readonly customerRepository: CustomerRepositoryPort,
  ) {}

  async execute(id: string): AsyncResult<Customer, AppError> {
    if (!id) return err(AppError.validation('Customer id is required'));
    return this.customerRepository.findById(id);
  }
}
