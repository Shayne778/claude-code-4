import type { Request, Response, NextFunction } from 'express';
import { ZodSchema, ZodError } from 'zod';
import { AppError } from '../utils/AppError';

/**
 * Factory that returns an Express middleware validating req.body against a Zod schema.
 * On success, replaces req.body with the parsed (typed) value.
 */
export function validate<T>(schema: ZodSchema<T>) {
  return (req: Request, _res: Response, next: NextFunction): void => {
    const result = schema.safeParse(req.body);
    if (!result.success) {
      const details = (result.error as ZodError).flatten().fieldErrors;
      return next(AppError.badRequest('Validation failed', details));
    }
    req.body = result.data;
    next();
  };
}
