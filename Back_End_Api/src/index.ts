import 'reflect-metadata';
import { createServer } from 'node:http';
import app from './app';
import { pool } from './database';
import { port } from './config';
import courseAssignmentSrv from './api/course-assignment/course-assignment.service';

const server = createServer(app);

// Task 9: controllo scadenze all'avvio e poi ogni ora finche' il processo resta attivo.
// Non e' l'unico meccanismo: se l'hosting sospende il processo, lo script
// expire-assignments.ts (npm run assignments:expire) va pianificato come cron job.
const EXPIRY_CHECK_INTERVAL_MS = 60 * 60 * 1000;
function runExpiryCheck() {
  courseAssignmentSrv.expireOverdue()
    .then(updated => {
      if (updated > 0) {
        console.log(`assegnazioni scadute aggiornate: ${updated}`);
      }
    })
    .catch(err => console.error('Errore nel controllo scadenze', err));
}

// Verifica la connessione a PostgreSQL/Neon prima di accettare richieste.
pool.query('SELECT 1')
.then(() => {
  server.listen(port, () => {
    console.log(`server listening on port ${port}`);
  });
  runExpiryCheck();
  setInterval(runExpiryCheck, EXPIRY_CHECK_INTERVAL_MS).unref();
})
.catch(err => {
  console.error('Impossibile connettersi al database:', err);
  process.exit(1);
});
