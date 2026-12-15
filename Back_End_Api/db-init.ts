import { pool } from './src/database';
import { schemaSql } from './src/schema';

// Crea (o aggiorna) le tabelle del database definito in DATABASE_URL.
// Uso: npm run db:init
pool.query(schemaSql)
  .then(() => console.log('schema database creato/aggiornato'))
  .then(() => pool.end())
  .then(() => process.exit(0))
  .catch(async err => {
    console.error(err);
    await pool.end();
    process.exit(1);
  });
