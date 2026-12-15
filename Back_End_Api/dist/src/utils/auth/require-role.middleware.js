"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.requireRole = void 0;
const forbidden_error_1 = require("../../errors/forbidden.error");
// Da usare DOPO isAuthenticated: es. router.get('/', isAuthenticated, requireRole('admin'), list)
const requireRole = (...roles) => {
    return (req, res, next) => {
        if (!req.user || !roles.includes(req.user.role)) {
            next(new forbidden_error_1.ForbiddenError());
            return;
        }
        next();
    };
};
exports.requireRole = requireRole;
