import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

// Carica le variabili da .env (se esiste) senza dipendenze extra.
// Le variabili impostate nell'ambiente (es. in produzione) hanno precedenza su .env.
// '..' copre l'avvio con tsx da src/, '../..' quello compilato in dist/src/.
const envPath = [join(__dirname, '..', '.env'), join(__dirname, '..', '..', '.env')].find(existsSync);
if (envPath) {
  for (const line of readFileSync(envPath, 'utf8').split(/\r?\n/)) {
    const match = line.match(/^\s*([\w.-]+)\s*=\s*(.*)?$/);
    if (match && process.env[match[1]] === undefined) {
      process.env[match[1]] = (match[2] ?? '').trim().replace(/^['"]|['"]$/g, '');
    }
  }
}

// TODO (Neon): sostituisci il placeholder con la connection string di Neon,
// oppure imposta DATABASE_URL in Back_End_Api/.env (vedi .env.example).
// Neon fornisce una URL del tipo:
// postgresql://utente:password@ep-xxx.region.aws.neon.tech/db?sslmode=require
export const databaseUrl =
  process.env.DATABASE_URL ||
  'postgresql://neondb_owner:npg_SUfl9Oe1agVX@ep-flat-pine-bg45shiv-pooler.c-9.eu-central-1.aws.neon.tech/SimulazioneEsame01?sslmode=require&channel_binding=require';

export const jwtSecret = process.env.JWT_SECRET || 'my_jwt_secret';

export const port = Number(process.env.PORT) || 3000;
