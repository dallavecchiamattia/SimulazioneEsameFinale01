import { RequestHandler, Router } from "express";
import { list, me } from "./user.controller";
import { isAuthenticated } from "../../utils/auth/authenticated.middleware";
import { requireRole } from "../../utils/auth/require-role.middleware";
import { validate } from "../../utils/validation-middleware";
import { QueryUserDto } from "./user.dto";

const router = Router();
const validateQuery = validate(QueryUserDto, 'query') as unknown as RequestHandler;

router.get('/', isAuthenticated, requireRole('admin'), validateQuery, list);
router.get('/me', isAuthenticated, me);

export default router;
