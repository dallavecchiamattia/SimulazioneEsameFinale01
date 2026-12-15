"use strict";
var __awaiter = (this && this.__awaiter) || function (thisArg, _arguments, P, generator) {
    function adopt(value) { return value instanceof P ? value : new P(function (resolve) { resolve(value); }); }
    return new (P || (P = Promise))(function (resolve, reject) {
        function fulfilled(value) { try { step(generator.next(value)); } catch (e) { reject(e); } }
        function rejected(value) { try { step(generator["throw"](value)); } catch (e) { reject(e); } }
        function step(result) { result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected); }
        step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.validate = void 0;
const class_transformer_1 = require("class-transformer");
const class_validator_1 = require("class-validator");
const validation_error_1 = require("../errors/validation-error");
function validateFn(dtoClass, origin) {
    return function (req, res, next) {
        return __awaiter(this, void 0, void 0, function* () {
            if (!req[origin]) {
                throw new Error(`Missing ${origin}`);
            }
            const data = (0, class_transformer_1.plainToClass)(dtoClass, req[origin]);
            const errors = yield (0, class_validator_1.validate)(data);
            if (errors.length === 0) {
                // fix for express > 5: makes req.query writable
                if (origin === 'query') {
                    Object.defineProperty(req, 'query', Object.assign(Object.assign({}, Object.getOwnPropertyDescriptor(req, 'query')), { value: req.query, writable: true }));
                }
                req[origin] = data;
                next();
            }
            else {
                next(new validation_error_1.ValidationError(errors));
            }
        });
    };
}
exports.validate = validateFn;
