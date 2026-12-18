import { Injectable } from '@nestjs/common';
import { AppError } from '../../../shared/errors/app-error';
import { PrismaService } from '../../../shared/database/prisma.service';
import { AsyncResult, err, ok } from '../../../shared/result';
import { CreateCustomerInput, Customer } from '../domain/customer.entity';
import { CustomerRepositoryPort } from '../domain/customer.repository.port';

@Injectable()
export class PrismaCustomerRepository implements CustomerRepositoryPort {
  constructor(private readonly prisma: PrismaService) {}

  async create(input: CreateCustomerInput): AsyncResult<Customer, AppError> {
    try {
      const customer = await this.prisma.customer.create({ data: input });
      return ok(customer);
    } catch (e) {
      return err(AppError.internal('Failed to create customer', e));
    }
  }

  async findById(id: string): AsyncResult<Customer, AppError> {
    try {
      const customer = await this.prisma.customer.findUnique({ where: { id } });
      if (!customer) return err(AppError.notFound('Customer not found', { id }));
      return ok(customer);
    } catch (e) {
      return err(AppError.internal('Failed to fetch customer', e));
    }
  }
}
