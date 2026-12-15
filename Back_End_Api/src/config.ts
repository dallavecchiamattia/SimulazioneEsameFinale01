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

// Variabili d'ambiente (vedi .env.example):
// - DATABASE_URL: connection string di Neon (obbligatoria);
// - JWT_SECRET: segreto per firmare i JWT (obbligatorio in produzione);
// - PORT: porta del server (impostata da Render, in locale 3000).
const isProduction = process.env.NODE_ENV === 'production';

function required(name: string): string {
  const value = process.env[name];
  if (!value) {
    throw new Error(`Variabile d'ambiente mancante: ${name} (vedi .env.example)`);
  }
  return value;
}

export const databaseUrl = required('DATABASE_URL');

export const jwtSecret = isProduction ? required('JWT_SECRET') : (process.env.JWT_SECRET || 'my_jwt_secret');

export const port = Number(process.env.PORT) || 3000;
