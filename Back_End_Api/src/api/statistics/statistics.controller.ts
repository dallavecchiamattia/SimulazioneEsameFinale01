import { Response, NextFunction } from 'express';
import { TypedRequest } from '../../utils/typed-request';
import { QueryAcademyStatisticsDto } from './statistics.dto';
import statisticsSrv from './statistics.service';

export const academy = async (
  req: TypedRequest<any, QueryAcademyStatisticsDto, any>,
  res: Response,
  next: NextFunction) => {
  try {
    const report = await statisticsSrv.academyCompletion(req.query);
    res.json(report);
  } catch(err) {
    next(err);
  }
}
