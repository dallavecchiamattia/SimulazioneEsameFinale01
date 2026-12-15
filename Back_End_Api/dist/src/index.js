"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
require("reflect-metadata");
const node_http_1 = require("node:http");
const app_1 = __importDefault(require("./app"));
const database_1 = require("./database");
const config_1 = require("./config");
const server = (0, node_http_1.createServer)(app_1.default);
// Verifica la connessione a PostgreSQL/Neon prima di accettare richieste.
database_1.pool.query('SELECT 1')
    .then(() => {
    server.listen(config_1.port, () => {
        console.log(`server listening on port ${config_1.port}`);
    });
})
    .catch(err => {
    console.error('Impossibile connettersi al database:', err);
    process.exit(1);
});
