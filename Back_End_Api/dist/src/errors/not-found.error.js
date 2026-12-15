"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.notFoundHandler = exports.NotFoundError = void 0;
class NotFoundError extends Error {
    constructor() {
        super();
        this.message = 'Entity not found';
        this.name = 'NotFound';
    }
}
exports.NotFoundError = NotFoundError;
;
const notFoundHandler = (err, req, res, next) => {
    if (err instanceof NotFoundError) {
        res.status(404);
        res.json({
            error: err.name,
            message: err.message
        });
    }
    else {
        next(err);
    }
};
exports.notFoundHandler = notFoundHandler;
