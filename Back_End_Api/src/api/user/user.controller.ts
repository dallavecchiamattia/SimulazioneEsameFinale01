import { NextFunction, Request, Response } from "express";
import { TypedRequest } from "../../utils/typed-request";
import { QueryUserDto } from "./user.dto";
import userSrv from "./user.service";

export const me = async (req: Request, res: Response, next: NextFunction) => {
  res.json(req.user);
}

// Solo admin (route protetta con requireRole('admin')): esempio di pagina/API riservata.
export const list = async (req: TypedRequest<any, any, any>, res: Response, next: NextFunction) => {
  try {
    // req.query e' gia' validato e convertito da validate(QueryUserDto, 'query').
    const filters: QueryUserDto = req.query;
    const users = await userSrv.find(filters);
    res.json(users);
  } catch(err) {
    next(err);
  }
}
