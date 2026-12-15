import { NextFunction, Request, Response } from 'express';

export class ForbiddenError extends Error {
  constructor() {
    super();
    this.message = 'You do not have permission to access this resource';
    this.name = 'Forbidden';
  }
};

export const forbiddenHandler = (err: Error, req: Request, res: Response, next: NextFunction) => {
  if (err instanceof ForbiddenError) {
    res.status(403);
    res.json({
      error: err.name,
      message: err.message
    });
  } else {
    next(err);
  }
}
