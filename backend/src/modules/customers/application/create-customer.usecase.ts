import { Inject, Injectable } from '@nestjs/common';
import { AppError } from '../../../shared/errors/app-error';
import { AsyncResult, err } from '../../../shared/result';
import { CreateCustomerInput, Customer } from '../domain/customer.entity';
import { CUSTOMER_REPOSITORY, CustomerRepositoryPort } from '../domain/customer.repository.port';

@Injectable()
export class CreateCustomerUseCase {
  constructor(
    @Inject(CUSTOMER_REPOSITORY)
    private readonly customerRepository: CustomerRepositoryPort,
  ) {}

  async execute(input: CreateCustomerInput): AsyncResult<Customer, AppError> {
    const email = input.email?.trim().toLowerCase();
    const name = input.name?.trim();
    const phone = input.phone?.trim();
    const address = input.address?.trim();
    const city = input.city?.trim();

    if (!name || !email || !phone || !address || !city) {
      return err(AppError.validation('All customer fields are required'));
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return err(AppError.validation('Invalid email format'));
    }
    if (phone.replace(/\D/g, '').length < 7) {
      return err(AppError.validation('Invalid phone number'));
    }

    return this.customerRepository.create({ name, email, phone, address, city });
  }
}
