import 'reflect-metadata';
import { createServer } from 'node:http';
import app from './app';
import { pool } from './database';
import { port } from './config';

const server = createServer(app);

// Verifica la connessione a PostgreSQL/Neon prima di accettare richieste.
pool.query('SELECT 1')
.then(() => {
  server.listen(port, () => {
    console.log(`server listening on port ${port}`);
  });
})
.catch(err => {
  console.error('Impossibile connettersi al database:', err);
  process.exit(1);
});
