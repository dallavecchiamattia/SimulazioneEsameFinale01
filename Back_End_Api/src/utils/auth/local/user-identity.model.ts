import { pgTable, text, timestamp, uuid } from "drizzle-orm/pg-core";
import { query } from "../../../database";
import { mapUserRow, UserRow, users } from "../../../api/user/user.model";
import { UserIdentity } from "./user-identity.entity";

// Schema Drizzle della tabella PostgreSQL user_identities (credenziali locali).
export const userIdentities = pgTable('user_identities', {
  id: uuid('id').primaryKey().defaultRandom(),
  userId: uuid('user_id').notNull().references(() => users.id, { onDelete: 'cascade' }),
  provider: text('provider').notNull().default('local'),
  username: text('username').notNull().unique(),
  hashedPassword: text('hashed_password').notNull(),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow()
});

type UserIdentityRow = UserRow & {
  identityId: string;
  provider: string;
  username: string;
  hashedPassword: string;
};

const identitySelect = `
  SELECT
    ui.id AS "identityId",
    ui.provider,
    ui.username,
    ui.hashed_password AS "hashedPassword",
    u.id,
    u.first_name AS "firstName",
    u.last_name AS "lastName",
    u.role
  FROM user_identities ui
  JOIN users u ON u.id = ui.user_id
`;

function mapIdentity(row: UserIdentityRow): UserIdentity {
  return {
    id: row.identityId,
    provider: row.provider,
    credentials: {
      username: row.username,
      hashedPassword: row.hashedPassword
    },
    user: mapUserRow(row)
  };
}

export const UserIdentityModel = {
  async findByUsername(username: string): Promise<UserIdentity | null> {
    const rows = await query<UserIdentityRow>(
      `${identitySelect} WHERE ui.username = $1`,
      [username]
    );
    return rows[0] ? mapIdentity(rows[0]) : null;
  },

  async existsByUsername(username: string): Promise<boolean> {
    const rows = await query<{ exists: boolean }>(
      'SELECT EXISTS (SELECT 1 FROM user_identities WHERE username = $1) AS exists',
      [username]
    );
    return rows[0].exists;
  },

  async create(data: {
    userId: string;
    username: string;
    hashedPassword: string;
    provider?: string;
  }): Promise<void> {
    await query(
      `INSERT INTO user_identities (user_id, provider, username, hashed_password)
       VALUES ($1, $2, $3, $4)`,
      [data.userId, data.provider ?? 'local', data.username, data.hashedPassword]
    );
  }
};
