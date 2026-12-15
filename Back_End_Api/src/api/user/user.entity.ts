export type UserRole = 'user' | 'admin';

export type User = {
  id: string;
  firstName: string;
  lastName: string;
  fullName: string;
  role: UserRole;
}
