import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { CustomersModule } from '../customers/customers.module';
import { DeliveriesModule } from '../deliveries/deliveries.module';
import { PaymentsModule } from '../payments/payments.module';
import { ProductsModule } from '../products/products.module';
import { CreateCheckoutUseCase } from './application/create-checkout.usecase';
import { GetTransactionUseCase } from './application/get-transaction.usecase';
import { TRANSACTION_REPOSITORY } from './domain/transaction.repository.port';
import { PrismaTransactionRepository } from './infrastructure/prisma-transaction.repository';
import { TransactionsController } from './infrastructure/transactions.controller';

@Module({
  imports: [ConfigModule, ProductsModule, CustomersModule, DeliveriesModule, PaymentsModule],
  controllers: [TransactionsController],
  providers: [
    CreateCheckoutUseCase,
    GetTransactionUseCase,
    { provide: TRANSACTION_REPOSITORY, useClass: PrismaTransactionRepository },
  ],
  exports: [TRANSACTION_REPOSITORY, GetTransactionUseCase],
})
export class TransactionsModule {}
