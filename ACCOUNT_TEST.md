# Account di test

Creati dallo script `Back_End_Api/seed.ts` (`npm run db:seed`). Il login usa l'email come username.

| Ruolo | Nome | Email | Password |
|---|---|---|---|
| Referente Academy (`admin`) | Admin Academy | `admin@academy.test` | `Admin123!` |
| Dipendente (`user`) | Giulia Bianchi | `dipendente@academy.test` | `Dipendente123!` |
| Dipendente (`user`) | Luca Verdi | `luca.verdi@academy.test` | `Dipendente123!` |
| Dipendente (`user`) | Anna Neri | `anna.neri@academy.test` | `Dipendente123!` |
| Dipendente (`user`) | Marco Romano | `marco.romano@academy.test` | `Dipendente123!` |
| Dipendente (`user`) | Sara Colombo | `sara.colombo@academy.test` | `Dipendente123!` |

## Note

- Il database contiene anche l'utente `user@example.com` (Mario Rossi), che non viene dal seed Academy ma dal template precedente: la sua password non è documentata qui.
- L'account consigliato per provare l'area dipendente è `dipendente@academy.test`, che ha assegnazioni in tutti gli stati.
- Le registrazioni dalla pagina `/register` creano sempre utenti con ruolo `user`.
