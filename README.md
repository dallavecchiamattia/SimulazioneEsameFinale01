# Template_Esame

Template di partenza per l'esame, basato sul progetto esistente
(`ITS_2527_angular` / `its_2527_api_server`) del quale mantiene stile,
struttura e logica. Devi solo sostituire entita/logica specifica del tuo
progetto: tutto il resto (auth, permessi, errori, viste, dati) e' pronto.
Il deploy non e' incluso: va configurato a mano (es. su Render).

```
Template_Esame/
  Front_End_Angular/   Angular 21 (standalone, signals, Bootstrap/ng-bootstrap)
  Back_End_Api/        Express 5 + PostgreSQL (Neon) + Passport (JWT + local)
```

## Avvio rapido

```bash
# 1) Backend
cd Back_End_Api
cp .env.example .env        # incolla la connection string di Neon in DATABASE_URL
npm install                 # installa anche pg (driver PostgreSQL)
npm run db:init             # crea le tabelle sul database Neon
npm run seed                # 200 prodotti + utenti admin/user di prova
npm run dev                 # http://localhost:3000

# 2) Frontend (in un altro terminale)
cd ../Front_End_Angular
npm ci
npm start                   # http://localhost:4200, proxy verso :3000 (proxy.conf.json)
```

Utenti di prova (creati dal seed):

| Email | Password | Ruolo |
|---|---|---|
| `admin@example.com` | `Admin123!` | `admin` |
| `user@example.com` | `User123!` | `user` |

## Cosa contiene gia' pronto

### Autenticazione, ruoli e permessi

- **Backend**: registrazione/login con Passport (`local` + JWT Bearer),
  password hashate con bcrypt, `isAuthenticated` e nuovo `requireRole('admin')`
  (`src/utils/auth/require-role.middleware.ts`). Il campo `role`
  (`'user' | 'admin'`, default `'user'`) sta su `User`; dalla registrazione
  non e' possibile auto-assegnarsi `admin` (il campo viene rimosso nel controller).
  Esempio completo: `GET /api/users` richiede login **e** ruolo admin.
- **Frontend**: `AuthService` signal con `currentUser`, `isAuthenticated`,
  `isAdmin`, `hasRole()`; interceptor JWT; guardie `authGuard` (rotta
  autenticata) e `roleGuard` (rotta per ruolo, `data: { roles: ['admin'] }`);
  direttive `*ifAuthenticated` e `*ifHasRole="'admin'"` per mostrare/nascondere
  parti di pagina. Pagina di esempio riservata: `/admin`.
- **Registrazione** (`/register`): form con nome, cognome, email, URL foto
  opzionale, **password + conferma password**. La validazione password lato
  frontend (`utils/password.validator.ts`: min 8 caratteri, maiuscola,
  minuscola, numero, carattere speciale) e' la stessa del backend
  (`RegisterDto`); gli utenti esistenti vengono segnalati con l'errore
  `UserExists` del backend.
- **Errori**: lato server handler centralizzati (`src/errors/`:
  `ValidationError` 400 con `details`, `Forbidden` 403, `NotFound` 404,
  generico 500) sempre con corpo `{ error, message }`; lato client
  `getApiErrorMessage()` (`utils/api-error.ts`) usato da login, registrazione
  e pagina admin, piu' pagina `**` 404 (`pages/not-found`).

### Rappresentazioni dei dati (card e tabella)

La stessa API `GET /api/products` (filtri `name`, `minPrice`, `maxPrice`)
alimenta due viste gia' collegate:

- **Card**: `/products` — griglia `ProductCardComponent` con filtro
  (`ProductFilterComponent`, filtri negli query param), dettaglio
  `/products/:id` e carrello laterale/comportamenti esistenti.
- **Tabella**: `/products-table` — `ProductTableComponent` con gli stessi
  filtri, colonne ordinabili (nome, prezzo, peso), dettaglio e "Add"
  disabilitato con tooltip per chi non ha fatto login, come nelle card.

Per adattarle al tuo esame: cambia `Product` in `entities.ts` /
`product.entity.ts` + `product.model.ts` e i campi mostrati nelle due viste.
Servizi, filtri, dettaglio e carrello restano invariati.

### Navbar

`components/navbar` e' gia' completa: Products, Products Table,
Checkout (solo se autenticato), Admin (solo ruolo admin), menu utente con
logout oppure Login/Register.

### Dati di prova e database

- PostgreSQL su **Neon**: la connection string e' un placeholder in
  `Back_End_Api/.env.example` (`DATABASE_URL`) e in `src/config.ts`
  (che legge `.env` in locale e le variabili d'ambiente in produzione).
  Crea il progetto su Neon e incolla la connection string (deve includere
  `sslmode=require`) in `DATABASE_URL`.
- Lo schema delle tabelle (`users`, `user_identities`, `products`,
  `cart_items`) e' in `Back_End_Api/src/schema.ts` ed e' idempotente:
  `npm run db:init` lo applica senza cancellare i dati.
- `npm run seed` (`seed.ts`): applica lo schema, svuota le tabelle e crea
  200 prodotti (Faker `it`) e i due utenti di prova sopra.
  `npm run gen-data` rigenera solo i prodotti.
- Le query SQL stanno nei file `*.model.ts` (product, cart-item, user,
  user-identity); i service/controller restano invariati.

### Deploy

Non incluso nel template: lo fai tu direttamente (es. Render).
Per il backend ti servono le variabili `DATABASE_URL`, `JWT_SECRET` e
`PORT` (impostata dall'ambiente); build `npm run build`, start
`npm run start:prod`. Dopo il deploy esegui una volta `npm run db:init`
(e, se vuoi i dati di esempio, `npm run seed`).

## Struttura

```
Front_End_Angular/src/app/
  components/  navbar, nav-user, product-card, product-filter, cart-item, side-cart, summary
  pages/       product-list, product-detail, product-container, product-table,
               checkout, login, register, admin, not-found
  services/    auth, jwt, product, cart-source, vat, user
  utils/       auth.guard, role.guard, auth.interceptor,
               if-authenticated, if-has-role, password.validator, api-error
  pipes/       discount-amount
  cart-utils.ts, entities.ts, app.routes.ts, app.config.ts

Back_End_Api/src/
  api/product, api/cart-item, api/user, api/auth   (entity/model/service/controller/dto/router)
  errors/      validation-error, not-found, forbidden, user-exists, generic
  utils/auth/  passport local+JWT, isAuthenticated, requireRole
  config.ts    DATABASE_URL / JWT_SECRET / PORT da .env o dall'ambiente
  database.ts  pool PostgreSQL (pg) + helper query
  schema.ts    DDL delle tabelle (idempotente)
  app.ts, index.ts
  seed.ts, gen-data.ts, db-init.ts (nella root del backend)
```
