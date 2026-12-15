import { pgTable, text, timestamp, uuid } from "drizzle-orm/pg-core";
import { query } from "../../database";
import { User, UserRole } from "./user.entity";

// Schema Drizzle della tabella PostgreSQL degli utenti (condiviso con gli altri moduli).
export const users = pgTable('users', {
  id: uuid('id').primaryKey().defaultRandom(),
  firstName: text('first_name').notNull(),
  lastName: text('last_name').notNull(),
  role: text('role', { enum: ['user', 'admin'] }).notNull().default('user'),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow()
});

export type UserRow = {
  id: string;
  firstName: string;
  lastName: string;
  role: UserRole;
};

const userColumns = `
  id,
  first_name AS "firstName",
  last_name AS "lastName",
  role
`;

export function mapUserRow(row: UserRow): User {
  return {
    id: row.id,
    firstName: row.firstName,
    lastName: row.lastName,
    fullName: `${row.firstName} ${row.lastName}`,
    role: row.role
  };
}

export type CreateUserData = {
  firstName: string;
  lastName: string;
  role?: UserRole;
};

export const UserModel = {
  async findAll(): Promise<User[]> {
    const rows = await query<UserRow>(
      `SELECT ${userColumns} FROM users ORDER BY last_name, first_name`
    );
    return rows.map(mapUserRow);
  },

  async getById(id: string): Promise<User | null> {
    const rows = await query<UserRow>(
      `SELECT ${userColumns} FROM users WHERE id = $1`,
      [id]
    );
    return rows[0] ? mapUserRow(rows[0]) : null;
  },

  async create(data: CreateUserData): Promise<User> {
    const rows = await query<UserRow>(
      `INSERT INTO users (first_name, last_name, role)
       VALUES ($1, $2, $3)
       RETURNING ${userColumns}`,
      [data.firstName, data.lastName, data.role ?? 'user']
    );
    return mapUserRow(rows[0]);
  },

  async remove(id: string): Promise<void> {
    await query('DELETE FROM users WHERE id = $1', [id]);
  }
};
