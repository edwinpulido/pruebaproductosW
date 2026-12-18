import { Injectable } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { AppError } from '../../../shared/errors/app-error';
import { PrismaService } from '../../../shared/database/prisma.service';
import { AsyncResult, err, ok } from '../../../shared/result';
import { ProductWithStock } from '../domain/product.entity';
import { ProductRepositoryPort } from '../domain/product.repository.port';

@Injectable()
export class PrismaProductRepository implements ProductRepositoryPort {
  constructor(private readonly prisma: PrismaService) {}

  async findAll(): AsyncResult<ProductWithStock[], AppError> {
    try {
      const products = await this.prisma.product.findMany({
        include: { stock: true },
        orderBy: { createdAt: 'asc' },
      });
      return ok(products.map((p) => this.toDomain(p)));
    } catch (e) {
      return err(AppError.internal('Failed to fetch products', e));
    }
  }

  async findById(id: string): AsyncResult<ProductWithStock, AppError> {
    try {
      const product = await this.prisma.product.findUnique({
        where: { id },
        include: { stock: true },
      });
      if (!product || !product.stock) {
        return err(AppError.notFound('Product not found', { id }));
      }
      return ok(this.toDomain(product));
    } catch (e) {
      return err(AppError.internal('Failed to fetch product', e));
    }
  }

  async decrementStock(productId: string, quantity: number): AsyncResult<ProductWithStock, AppError> {
    if (quantity <= 0) return err(AppError.validation('Quantity must be greater than zero'));
    try {
      const updated = await this.prisma.$transaction(async (tx) => {
        const stock = await tx.stock.findUnique({ where: { productId } });
        if (!stock) throw new NotFoundSentinel();
        if (stock.available < quantity) throw new InsufficientStockSentinel(stock.available);

        await tx.stock.update({
          where: { productId },
          data: { available: { decrement: quantity } },
        });

        return tx.product.findUnique({
          where: { id: productId },
          include: { stock: true },
        });
      });

      if (!updated || !updated.stock) {
        return err(AppError.notFound('Product not found after stock update', { productId }));
      }
      return ok(this.toDomain(updated));
    } catch (e) {
      if (e instanceof NotFoundSentinel) return err(AppError.notFound('Product not found', { productId }));
      if (e instanceof InsufficientStockSentinel) {
        return err(AppError.insufficientStock('Insufficient stock available', { available: e.available, requested: quantity }));
      }
      if (e instanceof Prisma.PrismaClientKnownRequestError) {
        return err(AppError.internal('Database error while updating stock', { code: e.code }));
      }
      return err(AppError.internal('Failed to update stock', e));
    }
  }

  private toDomain(product: {
    id: string;
    name: string;
    description: string;
    priceInCents: number;
    imageUrl: string;
    stock: { available: number; reserved: number } | null;
  }): ProductWithStock {
    return {
      id: product.id,
      name: product.name,
      description: product.description,
      priceInCents: product.priceInCents,
      imageUrl: product.imageUrl,
      stock: {
        available: product.stock?.available ?? 0,
        reserved: product.stock?.reserved ?? 0,
      },
    };
  }
}

class NotFoundSentinel extends Error {}
class InsufficientStockSentinel extends Error {
  constructor(public readonly available: number) {
    super('insufficient');
  }
}
