import { pool } from './src/database';
import courseAssignmentSrv from './src/api/course-assignment/course-assignment.service';

// Task 9: controllo delle scadenze delle assegnazioni.
// Pensato per essere eseguito periodicamente dall'ambiente di hosting
// (es. Render Cron Job o cron di sistema), indipendentemente dal server web.
// Uso: npm run assignments:expire (oppure, dopo la build, npm run assignments:expire:prod)
courseAssignmentSrv.expireOverdue()
  .then(updated => console.log(`assegnazioni scadute aggiornate: ${updated}`))
  .then(() => pool.end())
  .then(() => process.exit(0))
  .catch(async err => {
    console.error(err);
    await pool.end();
    process.exit(1);
  });
