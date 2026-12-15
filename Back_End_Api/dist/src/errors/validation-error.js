"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.validationHandler = exports.ValidationError = void 0;
class ValidationError extends Error {
    constructor(errors) {
        super();
        this.name = 'ValidationError';
        this.message = errors.map(error => {
            return Object.values(error.constraints).join(', ');
        }).join(', ');
        this.originalErrors = errors;
    }
}
exports.ValidationError = ValidationError;
const validationHandler = (err, req, res, next) => {
    if (err instanceof ValidationError) {
        res.status(400);
        res.json({
            error: err.name,
            message: err.message,
            details: err.originalErrors.map(err => ({
                property: err.property,
                value: err.value,
                constraints: err.constraints
            }))
        });
    }
    else {
        next(err);
    }
};
exports.validationHandler = validationHandler;
