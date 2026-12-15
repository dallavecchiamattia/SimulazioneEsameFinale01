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
const course_assignment_service_1 = __importDefault(require("./api/course-assignment/course-assignment.service"));
const server = (0, node_http_1.createServer)(app_1.default);
// Task 9: controllo scadenze all'avvio e poi ogni ora finche' il processo resta attivo.
// Non e' l'unico meccanismo: se l'hosting sospende il processo, lo script
// expire-assignments.ts (npm run assignments:expire) va pianificato come cron job.
const EXPIRY_CHECK_INTERVAL_MS = 60 * 60 * 1000;
function runExpiryCheck() {
    course_assignment_service_1.default.expireOverdue()
        .then(updated => {
        if (updated > 0) {
            console.log(`assegnazioni scadute aggiornate: ${updated}`);
        }
    })
        .catch(err => console.error('Errore nel controllo scadenze', err));
}
// Verifica la connessione a PostgreSQL/Neon prima di accettare richieste.
database_1.pool.query('SELECT 1')
    .then(() => {
    server.listen(config_1.port, () => {
        console.log(`server listening on port ${config_1.port}`);
    });
    runExpiryCheck();
    setInterval(runExpiryCheck, EXPIRY_CHECK_INTERVAL_MS).unref();
})
    .catch(err => {
    console.error('Impossibile connettersi al database:', err);
    process.exit(1);
});
