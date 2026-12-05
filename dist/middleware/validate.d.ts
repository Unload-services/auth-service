import { NextFunction, Request, Response } from 'express';
import { ZodTypeAny } from 'zod';
interface ValidationSchemas {
    body?: ZodTypeAny;
    query?: ZodTypeAny;
    params?: ZodTypeAny;
}
export declare function validateRequest(schemas: ValidationSchemas): (req: Request, _res: Response, next: NextFunction) => void;
export {};
