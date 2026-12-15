import { Response, NextFunction } from 'express';
import { TypedRequest } from '../../utils/typed-request';
import { CreateCourseAssignmentDto, UpdateCourseAssignmentDto, CompleteCourseAssignmentDto, QueryCourseAssignmentDto } from './course-assignment.dto';
import courseAssignmentSrv from './course-assignment.service';
import { NotFoundError } from '../../errors/not-found.error';

export const list = async (req: TypedRequest<any, QueryCourseAssignmentDto, any>, res: Response, next: NextFunction) => {
  try {
    const results = await courseAssignmentSrv.find(req.query, req.user!);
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
    const item = await courseAssignmentSrv.getById(id, req.user!);
    if (!item) {
      throw new NotFoundError();
    }

    res.json(item);
  } catch(err) {
    next(err);
  }
}

export const create = async (
  req: TypedRequest<CreateCourseAssignmentDto, any, any>,
  res: Response,
  next: NextFunction) => {
  try {
    const { courseId, employeeId, assignedAt, dueDate } = req.body;
    const created = await courseAssignmentSrv.create({
      courseId,
      employeeId,
      assignedAt,
      dueDate
    });

    res.status(201);
    res.json(created);
  } catch(err) {
    next(err);
  }
}

export const update = async (
  req: TypedRequest<UpdateCourseAssignmentDto, any, any>,
  res: Response,
  next: NextFunction) => {
  try {
    const id: string = req.params.id;
    const { courseId, employeeId, assignedAt, dueDate } = req.body;
    const updated = await courseAssignmentSrv.update(id, {
      courseId,
      employeeId,
      assignedAt,
      dueDate
    });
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
    const removed = await courseAssignmentSrv.remove(id);
    if (!removed) {
      throw new NotFoundError();
    }

    res.status(204);
    res.send();
  } catch(err) {
    next(err);
  }
}

export const cancel = async (
  req: TypedRequest<any, any, any>,
  res: Response,
  next: NextFunction) => {
  try {
    const id: string = req.params.id;
    const updated = await courseAssignmentSrv.cancel(id);
    if (!updated) {
      throw new NotFoundError();
    }

    res.json(updated);
  } catch(err) {
    next(err);
  }
}

export const complete = async (
  req: TypedRequest<CompleteCourseAssignmentDto, any, any>,
  res: Response,
  next: NextFunction) => {
  try {
    const id: string = req.params.id;
    const updated = await courseAssignmentSrv.complete(id, req.body.completedAt, req.user!);
    if (!updated) {
      throw new NotFoundError();
    }

    res.json(updated);
  } catch(err) {
    next(err);
  }
}
