import { RequestHandler, Router } from "express";
import { cancel, complete, create, detail, list, remove, update } from "./course-assignment.controller";
import { validate } from "../../utils/validation-middleware";
import { CreateCourseAssignmentDto, UpdateCourseAssignmentDto, CompleteCourseAssignmentDto, QueryCourseAssignmentDto } from "./course-assignment.dto";
import { IdParams } from "../../utils/id-params";
import { isAuthenticated } from "../../utils/auth/authenticated.middleware";
import { requireRole } from "../../utils/auth/require-role.middleware";

const router = Router();
const validateIdParams = validate(IdParams, 'params') as unknown as RequestHandler;

router.use(isAuthenticated);
router.get('/', validate(QueryCourseAssignmentDto, 'query'), list);
router.get('/:id', validateIdParams, detail);
router.post('/', requireRole('admin'), validate(CreateCourseAssignmentDto, 'body'), create);
router.put('/:id',
  requireRole('admin'),
  validateIdParams,
  validate(UpdateCourseAssignmentDto, 'body'),
  update);
router.delete('/:id',
  requireRole('admin'),
  validateIdParams,
  remove);
router.patch('/:id/annulla',
  requireRole('admin'),
  validateIdParams,
  cancel);
router.patch('/:id/completa',
  validateIdParams,
  validate(CompleteCourseAssignmentDto, 'body'),
  complete);

export default router;
