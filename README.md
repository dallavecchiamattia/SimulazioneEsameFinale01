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

## Deploy su Render

Il file `render.yaml` (Blueprint) crea due servizi: `academy-api` (backend) e `academy-web` (frontend statico).
Il database resta su Neon (le tabelle e il seed vanno gia' eseguiti, vedi sopra).

Variabili d'ambiente:

| Servizio | Variabile | Valore |
|---|---|---|
| `academy-api` | `DATABASE_URL` | connection string di Neon (con `sslmode=require`) |
| `academy-api` | `JWT_SECRET` | stringa lunga e casuale (il Blueprint la genera da solo) |
| `academy-api` | `NODE_ENV` | `production` |
| `academy-api` | `NODE_VERSION` | `22` |
| `academy-web` | `NODE_VERSION` | `22` |

`PORT` la imposta Render. Il frontend non ha variabili: le chiamate `/api/*` vengono girate al backend
dalla regola di rewrite in `render.yaml` (se il servizio backend non si chiama `academy-api`,
cambia l'URL di destinazione, oppure aggiungi la regola dalla dashboard: Redirects/Rewrites).

Senza Blueprint, a mano:
- **Web Service** (root `Back_End_Api`): build `npm install --include=dev && npm run build`, start `npm run start:prod`.
- **Static Site** (root `Front_End_Angular`): build `npm ci && npm run build`, publish `dist/cart-fe/browser`,
  rewrite `/api/*` -> `https://<backend>.onrender.com/api/*` e `/*` -> `/index.html`.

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
