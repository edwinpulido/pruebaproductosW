import { Inject, Injectable } from '@nestjs/common';
import { AppError } from '../../../shared/errors/app-error';
import { AsyncResult, err } from '../../../shared/result';
import { ProductWithStock } from '../domain/product.entity';
import { PRODUCT_REPOSITORY, ProductRepositoryPort } from '../domain/product.repository.port';

@Injectable()
export class GetProductByIdUseCase {
  constructor(
    @Inject(PRODUCT_REPOSITORY)
    private readonly productRepository: ProductRepositoryPort,
  ) {}

  async execute(id: string): AsyncResult<ProductWithStock, AppError> {
    if (!id || !id.trim()) {
      return err(AppError.validation('Product id is required'));
    }
    return this.productRepository.findById(id);
  }
}
