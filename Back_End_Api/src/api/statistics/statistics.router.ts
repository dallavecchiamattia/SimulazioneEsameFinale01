import { Router } from "express";
import { academy } from "./statistics.controller";
import { validate } from "../../utils/validation-middleware";
import { QueryAcademyStatisticsDto } from "./statistics.dto";
import { isAuthenticated } from "../../utils/auth/authenticated.middleware";
import { requireRole } from "../../utils/auth/require-role.middleware";

const router = Router();

router.use(isAuthenticated, requireRole('admin'));
router.get('/academy', validate(QueryAcademyStatisticsDto, 'query'), academy);

export default router;
