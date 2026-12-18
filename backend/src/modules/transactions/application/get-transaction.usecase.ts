import { Inject, Injectable } from '@nestjs/common';
import { AppError } from '../../../shared/errors/app-error';
import { AsyncResult, err } from '../../../shared/result';
import { Transaction } from '../domain/transaction.entity';
import { TRANSACTION_REPOSITORY, TransactionRepositoryPort } from '../domain/transaction.repository.port';

@Injectable()
export class GetTransactionUseCase {
  constructor(
    @Inject(TRANSACTION_REPOSITORY)
    private readonly transactions: TransactionRepositoryPort,
  ) {}

  async execute(id: string): AsyncResult<Transaction, AppError> {
    if (!id) return err(AppError.validation('Transaction id is required'));
    return this.transactions.findById(id);
  }
}
