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
exports.remove = exports.deactivate = exports.update = exports.create = exports.detail = exports.list = void 0;
const course_service_1 = __importDefault(require("./course.service"));
const not_found_error_1 = require("../../errors/not-found.error");
const list = (req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const onlyActive = req.user.role !== 'admin';
        const results = yield course_service_1.default.find(req.query, onlyActive);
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
        const onlyActive = req.user.role !== 'admin';
        const item = yield course_service_1.default.getById(id, onlyActive);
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
const create = (req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const { title, description, category, durationHours, mandatory } = req.body;
        const created = yield course_service_1.default.create({
            title,
            description: description !== null && description !== void 0 ? description : '',
            category,
            durationHours,
            mandatory: mandatory !== null && mandatory !== void 0 ? mandatory : false
        });
        res.status(201);
        res.json(created);
    }
    catch (err) {
        next(err);
    }
});
exports.create = create;
const update = (req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const id = req.params.id;
        const { title, description, category, durationHours, mandatory } = req.body;
        const updated = yield course_service_1.default.update(id, {
            title,
            description: description !== null && description !== void 0 ? description : '',
            category,
            durationHours,
            mandatory
        });
        if (!updated) {
            throw new not_found_error_1.NotFoundError();
        }
        res.json(updated);
    }
    catch (err) {
        next(err);
    }
});
exports.update = update;
const deactivate = (req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const id = req.params.id;
        const updated = yield course_service_1.default.deactivate(id);
        if (!updated) {
            throw new not_found_error_1.NotFoundError();
        }
        res.json(updated);
    }
    catch (err) {
        next(err);
    }
});
exports.deactivate = deactivate;
const remove = (req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const id = req.params.id;
        const removed = yield course_service_1.default.remove(id);
        if (!removed) {
            throw new not_found_error_1.NotFoundError();
        }
        res.status(204);
        res.send();
    }
    catch (err) {
        next(err);
    }
});
exports.remove = remove;
