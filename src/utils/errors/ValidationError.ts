import { AppError } from './AppError';

/**
 * Erro de validação (400)
 */
export class ValidationError extends AppError {
  constructor(message: string) {
    super(message, 400);
  }
}

