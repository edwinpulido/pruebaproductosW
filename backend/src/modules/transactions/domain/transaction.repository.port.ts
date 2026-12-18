import { AppError } from '../../../shared/errors/app-error';
import { AsyncResult } from '../../../shared/result';
import { CreateTransactionInput, Transaction, UpdateTransactionStatusInput } from './transaction.entity';

export const TRANSACTION_REPOSITORY = Symbol('TRANSACTION_REPOSITORY');

export interface TransactionRepositoryPort {
  create(input: CreateTransactionInput): AsyncResult<Transaction, AppError>;
  findById(id: string): AsyncResult<Transaction, AppError>;
  findByReference(reference: string): AsyncResult<Transaction, AppError>;
  updateStatus(input: UpdateTransactionStatusInput): AsyncResult<Transaction, AppError>;
}
