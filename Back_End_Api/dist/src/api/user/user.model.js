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
exports.UserModel = exports.users = void 0;
exports.mapUserRow = mapUserRow;
const pg_core_1 = require("drizzle-orm/pg-core");
const database_1 = require("../../database");
// Schema Drizzle della tabella PostgreSQL degli utenti (condiviso con gli altri moduli).
exports.users = (0, pg_core_1.pgTable)('users', {
    id: (0, pg_core_1.uuid)('id').primaryKey().defaultRandom(),
    firstName: (0, pg_core_1.text)('first_name').notNull(),
    lastName: (0, pg_core_1.text)('last_name').notNull(),
    role: (0, pg_core_1.text)('role', { enum: ['user', 'admin'] }).notNull().default('user'),
    createdAt: (0, pg_core_1.timestamp)('created_at', { withTimezone: true }).notNull().defaultNow()
});
const userColumns = `
  id,
  first_name AS "firstName",
  last_name AS "lastName",
  role
`;
function mapUserRow(row) {
    return {
        id: row.id,
        firstName: row.firstName,
        lastName: row.lastName,
        fullName: `${row.firstName} ${row.lastName}`,
        role: row.role
    };
}
exports.UserModel = {
    findAll() {
        return __awaiter(this, void 0, void 0, function* () {
            const rows = yield (0, database_1.query)(`SELECT ${userColumns} FROM users ORDER BY last_name, first_name`);
            return rows.map(mapUserRow);
        });
    },
    getById(id) {
        return __awaiter(this, void 0, void 0, function* () {
            const rows = yield (0, database_1.query)(`SELECT ${userColumns} FROM users WHERE id = $1`, [id]);
            return rows[0] ? mapUserRow(rows[0]) : null;
        });
    },
    create(data) {
        return __awaiter(this, void 0, void 0, function* () {
            var _a;
            const rows = yield (0, database_1.query)(`INSERT INTO users (first_name, last_name, role)
       VALUES ($1, $2, $3)
       RETURNING ${userColumns}`, [data.firstName, data.lastName, (_a = data.role) !== null && _a !== void 0 ? _a : 'user']);
            return mapUserRow(rows[0]);
        });
    },
    remove(id) {
        return __awaiter(this, void 0, void 0, function* () {
            yield (0, database_1.query)('DELETE FROM users WHERE id = $1', [id]);
        });
    }
};
