import { Pool } from 'pg';
import { drizzle } from 'drizzle-orm/node-postgres';
import { databaseUrl } from './config';

// Pool di connessioni verso PostgreSQL (Neon in produzione, Postgres in locale).
// La connection string contiene gia' le opzioni necessarie (es. sslmode=require).
export const pool = new Pool({ connectionString: databaseUrl });

// Istanza Drizzle che riutilizza lo stesso pool PostgreSQL del progetto.
export const db = drizzle(pool);

pool.on('error', (err) => {
  console.error('Errore inatteso del pool PostgreSQL', err);
});

export async function query<T = unknown>(
  text: string,
  params: unknown[] = []
): Promise<T[]> {
  const result = await pool.query(text, params);
  return result.rows as T[];
}
