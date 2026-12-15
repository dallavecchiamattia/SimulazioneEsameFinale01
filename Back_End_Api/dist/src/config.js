"use strict";
var _a;
Object.defineProperty(exports, "__esModule", { value: true });
exports.port = exports.jwtSecret = exports.databaseUrl = void 0;
const node_fs_1 = require("node:fs");
const node_path_1 = require("node:path");
// Carica le variabili da .env (se esiste) senza dipendenze extra.
// Le variabili impostate nell'ambiente (es. in produzione) hanno precedenza su .env.
// '..' copre l'avvio con tsx da src/, '../..' quello compilato in dist/src/.
const envPath = [(0, node_path_1.join)(__dirname, '..', '.env'), (0, node_path_1.join)(__dirname, '..', '..', '.env')].find(node_fs_1.existsSync);
if (envPath) {
    for (const line of (0, node_fs_1.readFileSync)(envPath, 'utf8').split(/\r?\n/)) {
        const match = line.match(/^\s*([\w.-]+)\s*=\s*(.*)?$/);
        if (match && process.env[match[1]] === undefined) {
            process.env[match[1]] = ((_a = match[2]) !== null && _a !== void 0 ? _a : '').trim().replace(/^['"]|['"]$/g, '');
        }
    }
}
// TODO (Neon): sostituisci il placeholder con la connection string di Neon,
// oppure imposta DATABASE_URL in Back_End_Api/.env (vedi .env.example).
// Neon fornisce una URL del tipo:
// postgresql://utente:password@ep-xxx.region.aws.neon.tech/db?sslmode=require
exports.databaseUrl = process.env.DATABASE_URL ||
    'postgresql://neondb_owner:npg_SUfl9Oe1agVX@ep-flat-pine-bg45shiv-pooler.c-9.eu-central-1.aws.neon.tech/SimulazioneEsame01?sslmode=require&channel_binding=require';
exports.jwtSecret = process.env.JWT_SECRET || 'my_jwt_secret';
exports.port = Number(process.env.PORT) || 3000;
