"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.validateRequest = validateRequest;
const errors_1 = require("../utils/errors");
function validateRequest(schemas) {
    return (req, _res, next) => {
        if (schemas.body) {
            const result = schemas.body.safeParse(req.body);
            if (!result.success) {
                return next(new errors_1.BadRequestError('Validation failed for request body', 'VALIDATION_ERROR', result.error.flatten().fieldErrors));
            }
            req.body = result.data;
        }
        if (schemas.query) {
            const result = schemas.query.safeParse(req.query);
            if (!result.success) {
                return next(new errors_1.BadRequestError('Validation failed for query parameters', 'VALIDATION_ERROR', result.error.flatten().fieldErrors));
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
                return next(new errors_1.BadRequestError('Validation failed for route parameters', 'VALIDATION_ERROR', result.error.flatten().fieldErrors));
            }
            req.params = result.data;
        }
        next();
    };
}
//# sourceMappingURL=validate.js.map