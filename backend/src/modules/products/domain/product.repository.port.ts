import { AppError } from '../../../shared/errors/app-error';
import { AsyncResult } from '../../../shared/result';
import { ProductWithStock } from './product.entity';

export const PRODUCT_REPOSITORY = Symbol('PRODUCT_REPOSITORY');

export interface ProductRepositoryPort {
  findAll(): AsyncResult<ProductWithStock[], AppError>;
  findById(id: string): AsyncResult<ProductWithStock, AppError>;
  decrementStock(productId: string, quantity: number): AsyncResult<ProductWithStock, AppError>;
}
