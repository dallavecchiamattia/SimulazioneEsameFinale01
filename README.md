# Academy aziendale

Piattaforma interna per gestire i percorsi formativi dei dipendenti (consegna in `consegna.md`).

```
Front_End_Angular/   Angular 21 (standalone, signals, Bootstrap/ng-bootstrap)
Back_End_Api/        Express 5 + PostgreSQL (Neon) + Drizzle + Passport (JWT + local)
```

## Avvio

```bash
# Backend
cd Back_End_Api
cp .env.example .env     # DATABASE_URL (Neon) e JWT_SECRET
npm install
npm run db:init          # crea le tabelle
npm run db:seed          # dati di test
npm run dev              # http://localhost:3000
npm run assignments:expire   # porta a "Scaduto" le assegnazioni "Assegnato" oltre la scadenza

# Frontend (altro terminale)
cd Front_End_Angular
npm ci
npm start                # http://localhost:4200, proxy /api -> localhost:3000
```

Build: `npm run build` in entrambe le cartelle. Test frontend: `npm test`.

## Credenziali di test

| Ruolo | Email | Password |
|---|---|---|
| Referente Academy (`admin`) | `admin@academy.test` | `Admin123!` |
| Dipendente (`user`) | `dipendente@academy.test` | `Dipendente123!` |

Altri dipendenti del seed usano la password `Dipendente123!`.

## Pagine per ruolo

| Pagina | Rotta | Ruolo |
|---|---|---|
| Login / Registrazione | `/login`, `/register` | pubblico |
| Dashboard (riepilogo e contatori) | `/dashboard` | tutti |
| I miei corsi (filtri, tab, completamento) | `/i-miei-corsi` | dipendente |
| Dettaglio assegnazione | `/i-miei-corsi/:id` | dipendente |
| Catalogo corsi (+ nuovo / modifica) | `/catalogo`, `/catalogo/nuovo`, `/catalogo/:id/modifica` | referente |
| Assegnazioni (+ assegna / modifica / dettaglio) | `/assegnazioni`, `/assegnazioni/nuova`, `/assegnazioni/:id`, `/assegnazioni/:id/modifica` | referente |
| Dipendenti | `/dipendenti` | referente |
| Statistiche | `/statistiche` | referente |

Filtri e pagina sono nei query params dell'URL (link condivisibili). Il backend resta responsabile dell'autorizzazione.

## Test delle API

Collection Postman: `Back_End_Api/postman/academy.postman_collection.json`
(variabili `baseUrl` e `token`; il token viene impostato dal test della richiesta di login).
