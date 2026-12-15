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
exports.db = exports.pool = void 0;
exports.query = query;
const pg_1 = require("pg");
const node_postgres_1 = require("drizzle-orm/node-postgres");
const config_1 = require("./config");
// Pool di connessioni verso PostgreSQL (Neon in produzione, Postgres in locale).
// La connection string contiene gia' le opzioni necessarie (es. sslmode=require).
exports.pool = new pg_1.Pool({ connectionString: config_1.databaseUrl });
// Istanza Drizzle che riutilizza lo stesso pool PostgreSQL del progetto.
exports.db = (0, node_postgres_1.drizzle)(exports.pool);
exports.pool.on('error', (err) => {
    console.error('Errore inatteso del pool PostgreSQL', err);
});
function query(text_1) {
    return __awaiter(this, arguments, void 0, function* (text, params = []) {
        const result = yield exports.pool.query(text, params);
        return result.rows;
    });
}
