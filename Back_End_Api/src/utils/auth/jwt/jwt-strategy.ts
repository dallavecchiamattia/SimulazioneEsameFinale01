import passport from "passport";
import { ExtractJwt, Strategy as JwtStrategy } from "passport-jwt";
import userSrv from "../../../api/user/user.service";
import { jwtSecret } from "../../../config";

passport.use(new JwtStrategy({
    jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
    secretOrKey: jwtSecret
  },
  async (payload, done) => {
    try {
      const user = await userSrv.getById(payload.id);
      if (user) {
        done(null, user);
      } else {
        done(null, false, { message: 'invalid token' });
      }
    } catch(err) {
      done(err);
    }
  })
)
