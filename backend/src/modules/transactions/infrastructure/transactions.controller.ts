import { Body, Controller, Get, Param, Post } from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import {
  IsEmail,
  IsInt,
  IsNotEmpty,
  IsObject,
  IsOptional,
  IsString,
  Matches,
  Min,
  ValidateNested,
} from 'class-validator';
import { mapAppErrorToHttp } from '../../../shared/http/map-app-error';
import { CreateCheckoutUseCase } from '../application/create-checkout.usecase';
import { GetTransactionUseCase } from '../application/get-transaction.usecase';

class CheckoutCustomerDto {
  @IsString() @IsNotEmpty() name: string;
  @IsEmail() email: string;
  @IsString() @IsNotEmpty() phone: string;
  @IsString() @IsNotEmpty() address: string;
  @IsString() @IsNotEmpty() city: string;
}

class CheckoutCardDto {
  @IsString() @IsNotEmpty() number: string;
  @IsString() @Matches(/^\d{3,4}$/) cvc: string;
  @IsString() @Matches(/^(0?[1-9]|1[0-2])$/) expMonth: string;
  @IsString() @Matches(/^\d{2,4}$/) expYear: string;
  @IsString() @IsNotEmpty() cardHolder: string;
  @IsOptional() @IsInt() @Min(1) installments?: number;
}

class CreateCheckoutDto {
  @IsString() @IsNotEmpty() productId: string;
  @IsInt() @Min(1) quantity: number;
  @IsString() @IsNotEmpty() acceptanceToken: string;

  @ValidateNested() @Type(() => CheckoutCustomerDto) @IsObject()
  customer: CheckoutCustomerDto;

  @ValidateNested() @Type(() => CheckoutCardDto) @IsObject()
  card: CheckoutCardDto;
}

@ApiTags('transactions')
@Controller('transactions')
export class TransactionsController {
  constructor(
    private readonly createCheckout: CreateCheckoutUseCase,
    private readonly getTransaction: GetTransactionUseCase,
  ) {}

  @Post('checkout')
  @ApiOperation({ summary: 'Create a PENDING transaction, process card payment, and finalize transaction' })
  async checkout(@Body() dto: CreateCheckoutDto) {
    const result = await this.createCheckout.execute(dto);
    if (result.err) throw mapAppErrorToHttp(result.error);
    return result.value;
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get transaction by id' })
  async getById(@Param('id') id: string) {
    const result = await this.getTransaction.execute(id);
    if (result.err) throw mapAppErrorToHttp(result.error);
    return result.value;
  }
}
