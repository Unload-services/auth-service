import { NextFunction, Request, Response } from 'express';
import { ZodTypeAny } from 'zod';
import { BadRequestError } from '../utils/errors';

interface ValidationSchemas {
  body?: ZodTypeAny;
  query?: ZodTypeAny;
  params?: ZodTypeAny;
}

export function validateRequest(schemas: ValidationSchemas) {
  return (req: Request, _res: Response, next: NextFunction): void => {
    if (schemas.body) {
      const result = schemas.body.safeParse(req.body);
      if (!result.success) {
        return next(
          new BadRequestError(
            'Validation failed for request body',
            'VALIDATION_ERROR',
            result.error.flatten().fieldErrors,
          ),
        );
      }
      req.body = result.data;
    }

    if (schemas.query) {
      const result = schemas.query.safeParse(req.query);
      if (!result.success) {
        return next(
          new BadRequestError(
            'Validation failed for query parameters',
            'VALIDATION_ERROR',
            result.error.flatten().fieldErrors,
          ),
        );
      }
      // Express 5 defines req.query as a getter on IncomingMessage; override cleanly for coerced values
      Object.defineProperty(req, 'query', {
        value: result.data,
        writable: true,
        enumerable: true,
        configurable: true,
      });
    }

    if (schemas.params) {
      const result = schemas.params.safeParse(req.params);
      if (!result.success) {
        return next(
          new BadRequestError(
            'Validation failed for route parameters',
            'VALIDATION_ERROR',
            result.error.flatten().fieldErrors,
          ),
        );
      }
      req.params = result.data as Record<string, string>;
    }

    next();
  };
}
