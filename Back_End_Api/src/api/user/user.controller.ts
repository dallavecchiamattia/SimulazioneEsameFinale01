import { NextFunction, Request, Response } from "express";
import userSrv from "./user.service";

export const me = async (req: Request, res: Response, next: NextFunction) => {
  res.json(req.user);
}

// Solo admin (route protetta con requireRole('admin')): esempio di pagina/API riservata.
export const list = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const users = await userSrv.findAll();
    res.json(users);
  } catch(err) {
    next(err);
  }
}
