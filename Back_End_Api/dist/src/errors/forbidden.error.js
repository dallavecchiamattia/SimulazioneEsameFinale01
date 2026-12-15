"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.forbiddenHandler = exports.ForbiddenError = void 0;
class ForbiddenError extends Error {
    constructor() {
        super();
        this.message = 'You do not have permission to access this resource';
        this.name = 'Forbidden';
    }
}
exports.ForbiddenError = ForbiddenError;
;
const forbiddenHandler = (err, req, res, next) => {
    if (err instanceof ForbiddenError) {
        res.status(403);
        res.json({
            error: err.name,
            message: err.message
        });
    }
    else {
        next(err);
    }
};
exports.forbiddenHandler = forbiddenHandler;
