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
// Variabili d'ambiente (vedi .env.example):
// - DATABASE_URL: connection string di Neon (obbligatoria);
// - JWT_SECRET: segreto per firmare i JWT (obbligatorio in produzione);
// - PORT: porta del server (impostata da Render, in locale 3000).
const isProduction = process.env.NODE_ENV === 'production';
function required(name) {
    const value = process.env[name];
    if (!value) {
        throw new Error(`Variabile d'ambiente mancante: ${name} (vedi .env.example)`);
    }
    return value;
}
exports.databaseUrl = required('DATABASE_URL');
exports.jwtSecret = isProduction ? required('JWT_SECRET') : (process.env.JWT_SECRET || 'my_jwt_secret');
exports.port = Number(process.env.PORT) || 3000;
