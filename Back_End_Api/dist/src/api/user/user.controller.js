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
exports.list = exports.me = void 0;
const user_service_1 = __importDefault(require("./user.service"));
const me = (req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    res.json(req.user);
});
exports.me = me;
// Solo admin (route protetta con requireRole('admin')): esempio di pagina/API riservata.
const list = (req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        // req.query e' gia' validato e convertito da validate(QueryUserDto, 'query').
        const filters = req.query;
        const users = yield user_service_1.default.find(filters);
        res.json(users);
    }
    catch (err) {
        next(err);
    }
});
exports.list = list;
