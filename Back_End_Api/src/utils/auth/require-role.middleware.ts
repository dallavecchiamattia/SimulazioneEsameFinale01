import { NextFunction, Request, Response } from "express";
import { ForbiddenError } from "../../errors/forbidden.error";

// Da usare DOPO isAuthenticated: es. router.get('/', isAuthenticated, requireRole('admin'), list)
export const requireRole = (...roles: string[]) => {
  return (req: Request, res: Response, next: NextFunction) => {
    if (!req.user || !roles.includes(req.user.role)) {
      next(new ForbiddenError());
      return;
    }
    next();
  };
};
