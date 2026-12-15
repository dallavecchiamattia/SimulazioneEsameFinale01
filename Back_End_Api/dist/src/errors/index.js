"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.errorHandlers = void 0;
const validation_error_1 = require("./validation-error");
const generic_1 = require("./generic");
const not_found_error_1 = require("./not-found.error");
const forbidden_error_1 = require("./forbidden.error");
exports.errorHandlers = [validation_error_1.validationHandler, not_found_error_1.notFoundHandler, forbidden_error_1.forbiddenHandler, generic_1.genericErrorHandler];
