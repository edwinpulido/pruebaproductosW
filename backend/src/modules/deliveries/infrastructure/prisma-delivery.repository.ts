import { Injectable } from '@nestjs/common';
import { AppError } from '../../../shared/errors/app-error';
import { PrismaService } from '../../../shared/database/prisma.service';
import { AsyncResult, err, ok } from '../../../shared/result';
import { CreateDeliveryInput, Delivery } from '../domain/delivery.entity';
import { DeliveryRepositoryPort } from '../domain/delivery.repository.port';

@Injectable()
export class PrismaDeliveryRepository implements DeliveryRepositoryPort {
  constructor(private readonly prisma: PrismaService) {}

  async create(input: CreateDeliveryInput): AsyncResult<Delivery, AppError> {
    try {
      const delivery = await this.prisma.delivery.create({
        data: { ...input, status: 'ASSIGNED' },
      });
      return ok(delivery as Delivery);
    } catch (e: any) {
      if (e?.code === 'P2002') {
        return err(AppError.conflict('Delivery already exists for this transaction'));
      }
      return err(AppError.internal('Failed to create delivery', e));
    }
  }

  async findByTransactionId(transactionId: string): AsyncResult<Delivery, AppError> {
    try {
      const delivery = await this.prisma.delivery.findUnique({ where: { transactionId } });
      if (!delivery) return err(AppError.notFound('Delivery not found', { transactionId }));
      return ok(delivery as Delivery);
    } catch (e) {
      return err(AppError.internal('Failed to fetch delivery', e));
    }
  }

  async findById(id: string): AsyncResult<Delivery, AppError> {
    try {
      const delivery = await this.prisma.delivery.findUnique({ where: { id } });
      if (!delivery) return err(AppError.notFound('Delivery not found', { id }));
      return ok(delivery as Delivery);
    } catch (e) {
      return err(AppError.internal('Failed to fetch delivery', e));
    }
  }
}
