import { Inject, Injectable } from '@nestjs/common';
import { AppError } from '../../../shared/errors/app-error';
import { AsyncResult } from '../../../shared/result';
import { ProductWithStock } from '../domain/product.entity';
import { PRODUCT_REPOSITORY, ProductRepositoryPort } from '../domain/product.repository.port';

@Injectable()
export class GetProductsUseCase {
  constructor(
    @Inject(PRODUCT_REPOSITORY)
    private readonly productRepository: ProductRepositoryPort,
  ) {}

  execute(): AsyncResult<ProductWithStock[], AppError> {
    return this.productRepository.findAll();
  }
}
