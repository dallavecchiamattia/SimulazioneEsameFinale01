import { Response, NextFunction } from 'express';
import { TypedRequest } from '../../utils/typed-request';
import { CreateCourseDto, QueryCourseDto, UpdateCourseDto } from './course.dto';
import courseSrv from './course.service';
import { NotFoundError } from '../../errors/not-found.error';

export const list = async (req: TypedRequest<any, QueryCourseDto, any>, res: Response, next: NextFunction) => {
  try {
    const onlyActive = req.user!.role !== 'admin';
    const results = await courseSrv.find(req.query, onlyActive);
    res.json(results);
  } catch(err) {
    next(err);
  }
}

export const detail = async (
  req: TypedRequest<any, any, any>,
  res: Response,
  next: NextFunction) => {
  try {
    const id: string = req.params.id;
    const onlyActive = req.user!.role !== 'admin';
    const item = await courseSrv.getById(id, onlyActive);
    if (!item) {
      throw new NotFoundError();
    }

    res.json(item);
  } catch(err) {
    next(err);
  }
}

export const create = async (
  req: TypedRequest<CreateCourseDto, any, any>,
  res: Response,
  next: NextFunction) => {
  try {
    const { title, description, category, durationHours, mandatory } = req.body;
    const created = await courseSrv.create({
      title,
      description: description ?? '',
      category,
      durationHours,
      mandatory: mandatory ?? false
    });

    res.status(201);
    res.json(created);
  } catch(err) {
    next(err);
  }
}

export const update = async (
  req: TypedRequest<UpdateCourseDto, any, any>,
  res: Response,
  next: NextFunction) => {
  try {
    const id: string = req.params.id;
    const { title, description, category, durationHours, mandatory } = req.body;
    const updated = await courseSrv.update(id, {
      title,
      description: description ?? '',
      category,
      durationHours,
      mandatory
    });
    if (!updated) {
      throw new NotFoundError();
    }

    res.json(updated);
  } catch(err) {
    next(err);
  }
}

export const deactivate = async (
  req: TypedRequest<any, any, any>,
  res: Response,
  next: NextFunction) => {
  try {
    const id: string = req.params.id;
    const updated = await courseSrv.deactivate(id);
    if (!updated) {
      throw new NotFoundError();
    }

    res.json(updated);
  } catch(err) {
    next(err);
  }
}

export const remove = async (
  req: TypedRequest<any, any, any>,
  res: Response,
  next: NextFunction) => {
  try {
    const id: string = req.params.id;
    const removed = await courseSrv.remove(id);
    if (!removed) {
      throw new NotFoundError();
    }

    res.status(204);
    res.send();
  } catch(err) {
    next(err);
  }
}
