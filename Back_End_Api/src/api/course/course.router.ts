import { RequestHandler, Router } from "express";
import { create, deactivate, detail, list, remove, update } from "./course.controller";
import { validate } from "../../utils/validation-middleware";
import { CreateCourseDto, QueryCourseDto, UpdateCourseDto } from "./course.dto";
import { IdParams } from "../../utils/id-params";
import { isAuthenticated } from "../../utils/auth/authenticated.middleware";
import { requireRole } from "../../utils/auth/require-role.middleware";

const router = Router();
const validateIdParams = validate(IdParams, 'params') as unknown as RequestHandler;

router.use(isAuthenticated);
router.get('/', validate(QueryCourseDto, 'query'), list);
router.get('/:id', validateIdParams, detail);
router.post('/', requireRole('admin'), validate(CreateCourseDto, 'body'), create);
router.put('/:id',
  requireRole('admin'),
  validateIdParams,
  validate(UpdateCourseDto, 'body'),
  update);
router.delete('/:id',
  requireRole('admin'),
  validateIdParams,
  remove);
router.patch('/:id/disattiva',
  requireRole('admin'),
  validateIdParams,
  deactivate);

export default router;
