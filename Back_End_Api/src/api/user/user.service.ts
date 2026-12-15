import { UserExistsError } from "../../errors/user-exists.error";
import { UserIdentityModel } from "../../utils/auth/local/user-identity.model";
import { User, UserRole } from "./user.entity";
import { UserModel } from "./user.model";
import * as bcrypt from 'bcrypt';

export class UserService {
  async findAll(): Promise<User[]> {
    return UserModel.findAll();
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
