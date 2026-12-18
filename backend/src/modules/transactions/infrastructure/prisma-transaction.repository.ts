import { Injectable } from '@nestjs/common';
import { AppError } from '../../../shared/errors/app-error';
import { PrismaService } from '../../../shared/database/prisma.service';
import { AsyncResult, err, ok } from '../../../shared/result';
import {
  CreateTransactionInput,
  Transaction,
  UpdateTransactionStatusInput,
} from '../domain/transaction.entity';
import { TransactionRepositoryPort } from '../domain/transaction.repository.port';

@Injectable()
export class PrismaTransactionRepository implements TransactionRepositoryPort {
  constructor(private readonly prisma: PrismaService) {}

  async create(input: CreateTransactionInput): AsyncResult<Transaction, AppError> {
    try {
      const tx = await this.prisma.transaction.create({ data: { ...input, status: 'PENDING' } });
      return ok(tx as Transaction);
    } catch (e: any) {
      if (e?.code === 'P2002') return err(AppError.conflict('Transaction reference already exists'));
      return err(AppError.internal('Failed to create transaction', e));
    }
  }

  async findById(id: string): AsyncResult<Transaction, AppError> {
    try {
      const tx = await this.prisma.transaction.findUnique({ where: { id } });
      if (!tx) return err(AppError.notFound('Transaction not found', { id }));
      return ok(tx as Transaction);
    } catch (e) {
      return err(AppError.internal('Failed to fetch transaction', e));
    }
  }

  async findByReference(reference: string): AsyncResult<Transaction, AppError> {
    try {
      const tx = await this.prisma.transaction.findUnique({ where: { reference } });
      if (!tx) return err(AppError.notFound('Transaction not found', { reference }));
      return ok(tx as Transaction);
    } catch (e) {
      return err(AppError.internal('Failed to fetch transaction', e));
    }
  }

  async updateStatus(input: UpdateTransactionStatusInput): AsyncResult<Transaction, AppError> {
    try {
      const tx = await this.prisma.transaction.update({
        where: { id: input.id },
        data: {
          status: input.status,
          providerTransactionId: input.providerTransactionId ?? undefined,
          lastError: input.lastError ?? undefined,
        },
      });
      return ok(tx as Transaction);
    } catch (e: any) {
      if (e?.code === 'P2025') return err(AppError.notFound('Transaction not found', { id: input.id }));
      return err(AppError.internal('Failed to update transaction', e));
    }
  }
}
