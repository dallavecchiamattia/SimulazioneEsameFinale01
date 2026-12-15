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
const database_1 = require("./src/database");
const schema_1 = require("./src/schema");
// Crea (o aggiorna) le tabelle del database definito in DATABASE_URL.
// Uso: npm run db:init
database_1.pool.query(schema_1.schemaSql)
    .then(() => console.log('schema database creato/aggiornato'))
    .then(() => database_1.pool.end())
    .then(() => process.exit(0))
    .catch((err) => __awaiter(void 0, void 0, void 0, function* () {
    console.error(err);
    yield database_1.pool.end();
    process.exit(1);
}));
