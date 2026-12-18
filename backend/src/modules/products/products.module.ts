import { Module } from '@nestjs/common';
import { GetProductByIdUseCase } from './application/get-product-by-id.usecase';
import { GetProductsUseCase } from './application/get-products.usecase';
import { PRODUCT_REPOSITORY } from './domain/product.repository.port';
import { PrismaProductRepository } from './infrastructure/prisma-product.repository';
import { ProductsController } from './infrastructure/products.controller';
import { StockController } from './infrastructure/stock.controller';

@Module({
  controllers: [ProductsController, StockController],
  providers: [
    GetProductsUseCase,
    GetProductByIdUseCase,
    { provide: PRODUCT_REPOSITORY, useClass: PrismaProductRepository },
  ],
  exports: [PRODUCT_REPOSITORY, GetProductByIdUseCase],
})
export class ProductsModule {}
