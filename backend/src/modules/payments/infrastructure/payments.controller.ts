import { Controller, Get } from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { mapAppErrorToHttp } from '../../../shared/http/map-app-error';
import { GetAcceptanceTokenUseCase } from '../application/get-acceptance-token.usecase';

@ApiTags('payments')
@Controller('payments')
export class PaymentsController {
  constructor(private readonly getAcceptanceToken: GetAcceptanceTokenUseCase) {}

  @Get('acceptance-token')
  @ApiOperation({ summary: 'Get payment acceptance token from provider' })
  async acceptanceToken() {
    const result = await this.getAcceptanceToken.execute();
    if (result.err) throw mapAppErrorToHttp(result.error);
    return result.value;
  }
}
