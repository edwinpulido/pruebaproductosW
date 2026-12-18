import { BadRequestException, ConflictException, InternalServerErrorException, NotFoundException, UnprocessableEntityException } from '@nestjs/common';
import { AppError } from '../errors/app-error';
import { mapAppErrorToHttp } from './map-app-error';

describe('mapAppErrorToHttp', () => {
  it('maps NOT_FOUND to 404', () => {
    expect(mapAppErrorToHttp(AppError.notFound('missing'))).toBeInstanceOf(NotFoundException);
  });
  it('maps VALIDATION_ERROR to 400', () => {
    expect(mapAppErrorToHttp(AppError.validation('bad'))).toBeInstanceOf(BadRequestException);
  });
  it('maps CONFLICT to 409', () => {
    expect(mapAppErrorToHttp(AppError.conflict('x'))).toBeInstanceOf(ConflictException);
  });
  it('maps INSUFFICIENT_STOCK to 422', () => {
    expect(mapAppErrorToHttp(AppError.insufficientStock('x'))).toBeInstanceOf(UnprocessableEntityException);
  });
  it('maps PAYMENT_PROVIDER_ERROR to 400', () => {
    expect(mapAppErrorToHttp(AppError.payment('x'))).toBeInstanceOf(BadRequestException);
  });
  it('maps INTERNAL_ERROR to 500', () => {
    expect(mapAppErrorToHttp(AppError.internal('x'))).toBeInstanceOf(InternalServerErrorException);
  });
});
