export type AppErrorCode =
  | 'NOT_FOUND'
  | 'VALIDATION_ERROR'
  | 'CONFLICT'
  | 'INSUFFICIENT_STOCK'
  | 'PAYMENT_PROVIDER_ERROR'
  | 'INTERNAL_ERROR';

export class AppError {
  constructor(
    public readonly code: AppErrorCode,
    public readonly message: string,
    public readonly details?: unknown,
  ) {}

  static notFound(message: string, details?: unknown): AppError {
    return new AppError('NOT_FOUND', message, details);
  }

  static validation(message: string, details?: unknown): AppError {
    return new AppError('VALIDATION_ERROR', message, details);
  }

  static conflict(message: string, details?: unknown): AppError {
    return new AppError('CONFLICT', message, details);
  }

  static insufficientStock(message: string, details?: unknown): AppError {
    return new AppError('INSUFFICIENT_STOCK', message, details);
  }

  static payment(message: string, details?: unknown): AppError {
    return new AppError('PAYMENT_PROVIDER_ERROR', message, details);
  }

  static internal(message: string, details?: unknown): AppError {
    return new AppError('INTERNAL_ERROR', message, details);
  }
}
