import { Controller, Get, Param } from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { mapAppErrorToHttp } from '../../../shared/http/map-app-error';
import { GetProductByIdUseCase } from '../application/get-product-by-id.usecase';
import { GetProductsUseCase } from '../application/get-products.usecase';

@ApiTags('products')
@Controller('products')
export class ProductsController {
  constructor(
    private readonly getProducts: GetProductsUseCase,
    private readonly getProductById: GetProductByIdUseCase,
  ) {}

  @Get()
  @ApiOperation({ summary: 'List products with available stock' })
  async list() {
    const result = await this.getProducts.execute();
    if (result.err) throw mapAppErrorToHttp(result.error);
    return result.value;
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get product detail with stock' })
  async getById(@Param('id') id: string) {
    const result = await this.getProductById.execute(id);
    if (result.err) throw mapAppErrorToHttp(result.error);
    return result.value;
  }
}
