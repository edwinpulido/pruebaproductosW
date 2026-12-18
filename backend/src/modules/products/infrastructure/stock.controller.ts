import { Controller, Get, Param } from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { mapAppErrorToHttp } from '../../../shared/http/map-app-error';
import { GetProductByIdUseCase } from '../application/get-product-by-id.usecase';
import { GetProductsUseCase } from '../application/get-products.usecase';

@ApiTags('stock')
@Controller('stock')
export class StockController {
  constructor(
    private readonly getProducts: GetProductsUseCase,
    private readonly getProductById: GetProductByIdUseCase,
  ) {}

  @Get()
  @ApiOperation({ summary: 'List stock for all products' })
  async list() {
    const result = await this.getProducts.execute();
    if (result.err) throw mapAppErrorToHttp(result.error);
    return result.value.map((p) => ({
      productId: p.id,
      name: p.name,
      available: p.stock.available,
      reserved: p.stock.reserved,
      priceInCents: p.priceInCents,
    }));
  }

  @Get(':productId')
  @ApiOperation({ summary: 'Get stock for a product' })
  async getByProduct(@Param('productId') productId: string) {
    const result = await this.getProductById.execute(productId);
    if (result.err) throw mapAppErrorToHttp(result.error);
    const p = result.value;
    return {
      productId: p.id,
      name: p.name,
      available: p.stock.available,
      reserved: p.stock.reserved,
      priceInCents: p.priceInCents,
    };
  }
}
