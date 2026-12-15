# Front_End_Angular

Frontend Angular 21 (standalone components, signals, Bootstrap/ng-bootstrap) del
template d'esame. È basato sul frontend del progetto `ITS_2527_angular` e ne
mantiene struttura, componenti e logica; le aggiunte riguardano registrazione,
pagina admin, vista a tabella, pagina 404 e gestione degli errori.

## Avvio

```bash
npm ci
npm start        # http://localhost:4200
```

Le chiamate a `/api/**` vengono inoltrate al backend su `http://localhost:3000`
tramite `proxy.conf.json`.

## Pagine

| Rotta | Componente | Note |
|---|---|---|
| `/products` | `ProductListComponent` | Vista a card, filtri, dettaglio, carrello laterale |
| `/products/:id` | `ProductDetailComponent` | Dettaglio prodotto, prezzo, quantità, add-to-cart |
| `/products-table` | `ProductTableComponent` | Vista a tabella: stessi filtri, ordinamento colonne, dettaglio, Add |
| `/checkout` | `CheckoutComponent` | Protetta da `authGuard` |
| `/login` | `LoginComponent` | Login con email + password |
| `/register` | `RegisterComponent` | Registrazione con conferma password |
| `/admin` | `AdminComponent` | Protetta da `roleGuard` (solo `admin`) |
| `**` | `NotFoundComponent` | Pagina 404 |

La navbar mostra Products, Products Table, Checkout (solo autenticati), Admin
(solo admin) e Login/Register oppure il menu utente con logout.

## Autenticazione e permessi

- `services/auth.service.ts`: `currentUser`, `isAuthenticated`, `isAdmin`,
  `hasRole()`, `whenReady()`;
- `utils/auth.guard.ts` e `utils/role.guard.ts`: aspettano il caricamento di
  `/api/users/me` prima di decidere, così un refresh su una pagina protetta non
  rimanda al login se il token è ancora valido;
- `utils/auth.interceptor.ts`: aggiunge il Bearer token;
- direttive `*ifAuthenticated` e `*ifHasRole="'admin'"`.

## Gestione degli errori

`utils/api-error.ts` interpreta il formato errori del backend 2527:

- `ValidationError` (400) con `details` per gli errori sui singoli campi;
- `UserExists` (400);
- `Forbidden` (403);
- `NotFound` (404);
- `LoginError` (401);
- errori generici (500).

Le pagine mostrano il messaggio dell'API, un fallback per stato HTTP (inclusi
errori di rete e risposte non JSON/HTML) e, per la registrazione, gli errori sui
campi del form. Le viste prodotti hanno stato di caricamento, messaggio di
errore e pulsante "Riprova"; il carrello espone `error` e `clearError()`.

## Test

```bash
npm test -- --watch=false
```

I test usano `src/app/testing/test-providers.ts` (stub di `AuthService`,
`ProductService`, `HttpClient` di test, provider per le direttive).
