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
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.detail = exports.list = void 0;
const employee_service_1 = __importDefault(require("./employee.service"));
const not_found_error_1 = require("../../errors/not-found.error");
const list = (req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const results = yield employee_service_1.default.find();
        res.json(results);
    }
    catch (err) {
        next(err);
    }
});
exports.list = list;
const detail = (req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const id = req.params.id;
        const item = yield employee_service_1.default.getById(id);
        if (!item) {
            throw new not_found_error_1.NotFoundError();
        }
        res.json(item);
    }
    catch (err) {
        next(err);
    }
});
exports.detail = detail;
