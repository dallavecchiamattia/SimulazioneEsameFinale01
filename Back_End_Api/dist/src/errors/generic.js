"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.genericErrorHandler = void 0;
const genericErrorHandler = (err, req, res, next) => {
    console.error(err);
    res.status(500);
    res.json({
        error: err.name,
        message: err.message
    });
};
exports.genericErrorHandler = genericErrorHandler;
