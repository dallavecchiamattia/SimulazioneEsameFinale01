export type UserRole = 'user' | 'admin';

export type User = {
  id: string;
  firstName: string;
  lastName: string;
  fullName: string;
  role: UserRole;
}

// Elemento della lista dipendenti (utenti con ruolo 'user') per gli admin:
// lo username proviene da user_identities, mai password o hash.
export type UserListItem = User & {
  username: string | null;
}
