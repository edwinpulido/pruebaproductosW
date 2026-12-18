import { Module } from '@nestjs/common';
import { CreateCustomerUseCase } from './application/create-customer.usecase';
import { GetCustomerUseCase } from './application/get-customer.usecase';
import { CUSTOMER_REPOSITORY } from './domain/customer.repository.port';
import { CustomersController } from './infrastructure/customers.controller';
import { PrismaCustomerRepository } from './infrastructure/prisma-customer.repository';

@Module({
  controllers: [CustomersController],
  providers: [
    CreateCustomerUseCase,
    GetCustomerUseCase,
    { provide: CUSTOMER_REPOSITORY, useClass: PrismaCustomerRepository },
  ],
  exports: [CUSTOMER_REPOSITORY, CreateCustomerUseCase, GetCustomerUseCase],
})
export class CustomersModule {}
