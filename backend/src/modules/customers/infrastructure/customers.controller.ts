import { Body, Controller, Get, Param, Post } from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { IsEmail, IsNotEmpty, IsString, MinLength } from 'class-validator';
import { mapAppErrorToHttp } from '../../../shared/http/map-app-error';
import { CreateCustomerUseCase } from '../application/create-customer.usecase';
import { GetCustomerUseCase } from '../application/get-customer.usecase';

class CreateCustomerDto {
  @IsString()
  @IsNotEmpty()
  @MinLength(2)
  name: string;

  @IsEmail()
  email: string;

  @IsString()
  @IsNotEmpty()
  phone: string;

  @IsString()
  @IsNotEmpty()
  address: string;

  @IsString()
  @IsNotEmpty()
  city: string;
}

@ApiTags('customers')
@Controller('customers')
export class CustomersController {
  constructor(
    private readonly createCustomer: CreateCustomerUseCase,
    private readonly getCustomer: GetCustomerUseCase,
  ) {}

  @Post()
  @ApiOperation({ summary: 'Create a customer' })
  async create(@Body() dto: CreateCustomerDto) {
    const result = await this.createCustomer.execute(dto);
    if (result.err) throw mapAppErrorToHttp(result.error);
    return result.value;
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get customer by id' })
  async getById(@Param('id') id: string) {
    const result = await this.getCustomer.execute(id);
    if (result.err) throw mapAppErrorToHttp(result.error);
    return result.value;
  }
}
