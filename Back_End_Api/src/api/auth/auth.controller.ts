import { NextFunction, Request, Response } from "express";
import { TypedRequest } from "../../utils/typed-request";
import { RegisterDto } from "./auth.dto";
import userSrv from '../user/user.service';
import { pick } from 'lodash';
import { UserExistsError } from "../../errors/user-exists.error";
import passport from "passport";
import * as jwt from 'jsonwebtoken';
import { jwtSecret } from "../../config";

export const register = async (
  req: TypedRequest<RegisterDto>,
  res: Response,
  next: NextFunction) => {
    try {
      const userData = pick(req.body, 'firstName', 'lastName');
      const credentials = pick(req.body, 'username', 'password');

      // Il ruolo non proviene mai dalla richiesta: la registrazione pubblica crea sempre 'user'.
      const newUser = await userSrv.add(userData, credentials, 'user');
      res.json(newUser);

    } catch(err) {
      if (err instanceof UserExistsError) {
        res.status(400);
        res.json({
          error: err.name,
          message: err.message
        });
      } else {
        next(err);
      }
    }
  }

  export const login = async (
    req: Request,
    res: Response,
    next: NextFunction) => {
      try {
        passport.authenticate('local',
          { session: false },
          (loginErr, user, info) => {

            if (loginErr) {
              next(loginErr);
              return;
            }

            if (!user) {
              res.status(401);
              res.json({
                error: 'LoginError',
                message: info.message
              });
              return;
            }

            // generare token
            const token = jwt.sign(user, jwtSecret, { expiresIn: '7 days' })
            res.json({
              user,
              token
            });
          }
        )(req, res, next);
      } catch(err) {
        next(err);
      }
  }
