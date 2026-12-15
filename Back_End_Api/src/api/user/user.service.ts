import { and, asc, countDistinct, eq, ilike, min, or, SQL } from "drizzle-orm";
import { db } from "../../database";
import { UserExistsError } from "../../errors/user-exists.error";
import { userIdentities, UserIdentityModel } from "../../utils/auth/local/user-identity.model";
import { Paginated, pageOffset, paginated } from "../../utils/pagination";
import { containsPattern } from "../../utils/query-params";
import { User, UserListItem, UserRole } from "./user.entity";
import { mapUserRow, UserModel, users } from "./user.model";
import { QueryUserDto } from "./user.dto";
import * as bcrypt from 'bcrypt';

export class UserService {
  // Lista paginata dei dipendenti (solo ruolo 'user', admin esclusi).
  // LEFT JOIN su user_identities per username, raggruppato per utente:
  // un utente con piu' identita' compare una sola volta.
  async find(filters: QueryUserDto): Promise<Paginated<UserListItem>> {
    const { search, page, limit } = filters;
    const conditions: SQL[] = [eq(users.role, 'user')];

    if (search !== undefined) {
      const pattern = containsPattern(search);
      conditions.push(or(
        ilike(users.firstName, pattern),
        ilike(users.lastName, pattern),
        ilike(userIdentities.username, pattern)
      )!);
    }

    const where = and(...conditions);
    const [rows, [{ totalItems }]] = await Promise.all([
      db
        .select({
          id: users.id,
          firstName: users.firstName,
          lastName: users.lastName,
          role: users.role,
          username: min(userIdentities.username)
        })
        .from(users)
        .leftJoin(userIdentities, eq(userIdentities.userId, users.id))
        .where(where)
        .groupBy(users.id)
        .orderBy(asc(users.lastName), asc(users.firstName), asc(users.id))
        .limit(limit)
        .offset(pageOffset(page, limit)),
      db
        .select({ totalItems: countDistinct(users.id) })
        .from(users)
        .leftJoin(userIdentities, eq(userIdentities.userId, users.id))
        .where(where)
    ]);

    const data = rows.map(row => ({ ...mapUserRow(row), username: row.username }));
    return paginated(data, page, limit, totalItems);
  }

  async getById(id: string): Promise<User | null> {
    return UserModel.getById(id);
  }

  async add(
    user: Omit<User, 'id' | 'fullName' | 'role'>,
    credentials: { username: string, password: string},
    role: UserRole = 'user'): Promise<User> {
    const existingIdentity =
      await UserIdentityModel.existsByUsername(credentials.username);
    if (existingIdentity) {
      throw new UserExistsError();
    }

    const hashedPassword = await bcrypt.hash(credentials.password, 10);

    const newUser = await UserModel.create({ ...user, role });

    try {
      await UserIdentityModel.create({
        provider: 'local',
        userId: newUser.id,
        username: credentials.username,
        hashedPassword
      });
    } catch (err) {
      // Evita di lasciare un utente senza credenziali se l'insert fallisce
      // (es. username duplicato inserito nel frattempo).
      await UserModel.remove(newUser.id);
      throw err;
    }

    return newUser;
  }
}

export default new UserService();
