import passport from "passport";
import { Strategy as LocalStrategy } from 'passport-local';
import { UserIdentityModel } from "./user-identity.model";
import * as bcrypt from 'bcrypt';

passport.use('local', new LocalStrategy(
  {
    usernameField: 'username',
    passwordField: 'password'
  },
  async function(username, password, done) {
    try {
      const identity = await UserIdentityModel.findByUsername(username);
      // non trovo l'utente
      if (!identity) {
        return done(null, false, { message: `username ${username} not found` });
      }

      const match = await bcrypt.compare(password, identity.credentials.hashedPassword);
      if (!match) {
        return done(null, false, { message: 'invalid password' });
      }

      done(null, identity.user);

    } catch(err) {
      done(err);
    }
  })
);
