"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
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
exports.UserService = void 0;
const drizzle_orm_1 = require("drizzle-orm");
const database_1 = require("../../database");
const user_exists_error_1 = require("../../errors/user-exists.error");
const user_identity_model_1 = require("../../utils/auth/local/user-identity.model");
const pagination_1 = require("../../utils/pagination");
const query_params_1 = require("../../utils/query-params");
const user_model_1 = require("./user.model");
const bcrypt = __importStar(require("bcrypt"));
class UserService {
    // Lista paginata dei dipendenti (solo ruolo 'user', admin esclusi).
    // LEFT JOIN su user_identities per username, raggruppato per utente:
    // un utente con piu' identita' compare una sola volta.
    find(filters) {
        return __awaiter(this, void 0, void 0, function* () {
            const { search, page, limit } = filters;
            const conditions = [(0, drizzle_orm_1.eq)(user_model_1.users.role, 'user')];
            if (search !== undefined) {
                const pattern = (0, query_params_1.containsPattern)(search);
                conditions.push((0, drizzle_orm_1.or)((0, drizzle_orm_1.ilike)(user_model_1.users.firstName, pattern), (0, drizzle_orm_1.ilike)(user_model_1.users.lastName, pattern), (0, drizzle_orm_1.ilike)(user_identity_model_1.userIdentities.username, pattern)));
            }
            const where = (0, drizzle_orm_1.and)(...conditions);
            const [rows, [{ totalItems }]] = yield Promise.all([
                database_1.db
                    .select({
                    id: user_model_1.users.id,
                    firstName: user_model_1.users.firstName,
                    lastName: user_model_1.users.lastName,
                    role: user_model_1.users.role,
                    username: (0, drizzle_orm_1.min)(user_identity_model_1.userIdentities.username)
                })
                    .from(user_model_1.users)
                    .leftJoin(user_identity_model_1.userIdentities, (0, drizzle_orm_1.eq)(user_identity_model_1.userIdentities.userId, user_model_1.users.id))
                    .where(where)
                    .groupBy(user_model_1.users.id)
                    .orderBy((0, drizzle_orm_1.asc)(user_model_1.users.lastName), (0, drizzle_orm_1.asc)(user_model_1.users.firstName), (0, drizzle_orm_1.asc)(user_model_1.users.id))
                    .limit(limit)
                    .offset((0, pagination_1.pageOffset)(page, limit)),
                database_1.db
                    .select({ totalItems: (0, drizzle_orm_1.countDistinct)(user_model_1.users.id) })
                    .from(user_model_1.users)
                    .leftJoin(user_identity_model_1.userIdentities, (0, drizzle_orm_1.eq)(user_identity_model_1.userIdentities.userId, user_model_1.users.id))
                    .where(where)
            ]);
            const data = rows.map(row => (Object.assign(Object.assign({}, (0, user_model_1.mapUserRow)(row)), { username: row.username })));
            return (0, pagination_1.paginated)(data, page, limit, totalItems);
        });
    }
    getById(id) {
        return __awaiter(this, void 0, void 0, function* () {
            return user_model_1.UserModel.getById(id);
        });
    }
    add(user_1, credentials_1) {
        return __awaiter(this, arguments, void 0, function* (user, credentials, role = 'user') {
            const existingIdentity = yield user_identity_model_1.UserIdentityModel.existsByUsername(credentials.username);
            if (existingIdentity) {
                throw new user_exists_error_1.UserExistsError();
            }
            const hashedPassword = yield bcrypt.hash(credentials.password, 10);
            const newUser = yield user_model_1.UserModel.create(Object.assign(Object.assign({}, user), { role }));
            try {
                yield user_identity_model_1.UserIdentityModel.create({
                    provider: 'local',
                    userId: newUser.id,
                    username: credentials.username,
                    hashedPassword
                });
            }
            catch (err) {
                // Evita di lasciare un utente senza credenziali se l'insert fallisce
                // (es. username duplicato inserito nel frattempo).
                yield user_model_1.UserModel.remove(newUser.id);
                throw err;
            }
            return newUser;
        });
    }
}
exports.UserService = UserService;
exports.default = new UserService();
