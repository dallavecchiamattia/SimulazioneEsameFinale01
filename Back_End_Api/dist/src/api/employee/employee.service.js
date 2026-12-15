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
exports.EmployeeService = void 0;
const drizzle_orm_1 = require("drizzle-orm");
const database_1 = require("../../database");
const user_model_1 = require("../user/user.model");
const employeeColumns = {
    id: user_model_1.users.id,
    firstName: user_model_1.users.firstName,
    lastName: user_model_1.users.lastName,
    picture: user_model_1.users.picture,
    username: user_model_1.userIdentities.username
};
function mapEmployeeRow(row) {
    var _a, _b;
    return {
        id: row.id,
        firstName: row.firstName,
        lastName: row.lastName,
        fullName: `${row.firstName} ${row.lastName}`,
        picture: (_a = row.picture) !== null && _a !== void 0 ? _a : '',
        username: (_b = row.username) !== null && _b !== void 0 ? _b : null
    };
}
class EmployeeService {
    find() {
        return __awaiter(this, void 0, void 0, function* () {
            const rows = yield database_1.db
                .select(employeeColumns)
                .from(user_model_1.users)
                .leftJoin(user_model_1.userIdentities, (0, drizzle_orm_1.eq)(user_model_1.userIdentities.userId, user_model_1.users.id))
                .where((0, drizzle_orm_1.eq)(user_model_1.users.role, 'user'))
                .orderBy((0, drizzle_orm_1.asc)(user_model_1.users.lastName), (0, drizzle_orm_1.asc)(user_model_1.users.firstName));
            return rows.map(mapEmployeeRow);
        });
    }
    getById(id) {
        return __awaiter(this, void 0, void 0, function* () {
            const rows = yield database_1.db
                .select(employeeColumns)
                .from(user_model_1.users)
                .leftJoin(user_model_1.userIdentities, (0, drizzle_orm_1.eq)(user_model_1.userIdentities.userId, user_model_1.users.id))
                .where((0, drizzle_orm_1.and)((0, drizzle_orm_1.eq)(user_model_1.users.id, id), (0, drizzle_orm_1.eq)(user_model_1.users.role, 'user')))
                .limit(1);
            return rows[0] ? mapEmployeeRow(rows[0]) : null;
        });
    }
}
exports.EmployeeService = EmployeeService;
exports.default = new EmployeeService();
