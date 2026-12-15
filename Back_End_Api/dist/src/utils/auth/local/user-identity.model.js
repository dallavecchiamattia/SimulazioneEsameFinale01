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
exports.UserIdentityModel = exports.userIdentities = void 0;
const pg_core_1 = require("drizzle-orm/pg-core");
const database_1 = require("../../../database");
const user_model_1 = require("../../../api/user/user.model");
// Schema Drizzle della tabella PostgreSQL user_identities (credenziali locali).
exports.userIdentities = (0, pg_core_1.pgTable)('user_identities', {
    id: (0, pg_core_1.uuid)('id').primaryKey().defaultRandom(),
    userId: (0, pg_core_1.uuid)('user_id').notNull().references(() => user_model_1.users.id, { onDelete: 'cascade' }),
    provider: (0, pg_core_1.text)('provider').notNull().default('local'),
    username: (0, pg_core_1.text)('username').notNull().unique(),
    hashedPassword: (0, pg_core_1.text)('hashed_password').notNull(),
    createdAt: (0, pg_core_1.timestamp)('created_at', { withTimezone: true }).notNull().defaultNow()
});
const identitySelect = `
  SELECT
    ui.id AS "identityId",
    ui.provider,
    ui.username,
    ui.hashed_password AS "hashedPassword",
    u.id,
    u.first_name AS "firstName",
    u.last_name AS "lastName",
    u.role
  FROM user_identities ui
  JOIN users u ON u.id = ui.user_id
`;
function mapIdentity(row) {
    return {
        id: row.identityId,
        provider: row.provider,
        credentials: {
            username: row.username,
            hashedPassword: row.hashedPassword
        },
        user: (0, user_model_1.mapUserRow)(row)
    };
}
exports.UserIdentityModel = {
    findByUsername(username) {
        return __awaiter(this, void 0, void 0, function* () {
            const rows = yield (0, database_1.query)(`${identitySelect} WHERE ui.username = $1`, [username]);
            return rows[0] ? mapIdentity(rows[0]) : null;
        });
    },
    existsByUsername(username) {
        return __awaiter(this, void 0, void 0, function* () {
            const rows = yield (0, database_1.query)('SELECT EXISTS (SELECT 1 FROM user_identities WHERE username = $1) AS exists', [username]);
            return rows[0].exists;
        });
    },
    create(data) {
        return __awaiter(this, void 0, void 0, function* () {
            var _a;
            yield (0, database_1.query)(`INSERT INTO user_identities (user_id, provider, username, hashed_password)
       VALUES ($1, $2, $3, $4)`, [data.userId, (_a = data.provider) !== null && _a !== void 0 ? _a : 'local', data.username, data.hashedPassword]);
        });
    }
};
