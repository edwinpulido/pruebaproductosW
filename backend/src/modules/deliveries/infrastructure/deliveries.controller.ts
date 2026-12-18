import { Controller, Get, Param } from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { mapAppErrorToHttp } from '../../../shared/http/map-app-error';
import { GetDeliveryUseCase } from '../application/get-delivery.usecase';

@ApiTags('deliveries')
@Controller('deliveries')
export class DeliveriesController {
  constructor(private readonly getDelivery: GetDeliveryUseCase) {}

  @Get(':id')
  @ApiOperation({ summary: 'Get delivery by id' })
  async getById(@Param('id') id: string) {
    const result = await this.getDelivery.executeById(id);
    if (result.err) throw mapAppErrorToHttp(result.error);
    return result.value;
  }

  @Get('transaction/:transactionId')
  @ApiOperation({ summary: 'Get delivery by transaction id' })
  async getByTransaction(@Param('transactionId') transactionId: string) {
    const result = await this.getDelivery.executeByTransaction(transactionId);
    if (result.err) throw mapAppErrorToHttp(result.error);
    return result.value;
  }
}
