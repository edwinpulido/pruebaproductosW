import {
  BadRequestException,
  ConflictException,
  HttpException,
  InternalServerErrorException,
  NotFoundException,
  UnprocessableEntityException,
} from '@nestjs/common';
import { AppError } from '../errors/app-error';

export function mapAppErrorToHttp(error: AppError): HttpException {
  const payload = { code: error.code, message: error.message, details: error.details };
  switch (error.code) {
    case 'NOT_FOUND':
      return new NotFoundException(payload);
    case 'VALIDATION_ERROR':
      return new BadRequestException(payload);
    case 'CONFLICT':
      return new ConflictException(payload);
    case 'INSUFFICIENT_STOCK':
      return new UnprocessableEntityException(payload);
    case 'PAYMENT_PROVIDER_ERROR':
      return new BadRequestException(payload);
    case 'INTERNAL_ERROR':
    default:
      return new InternalServerErrorException({ code: 'INTERNAL_ERROR', message: 'Internal server error' });
  }
}
