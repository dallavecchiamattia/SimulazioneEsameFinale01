import { Router } from "express";
import { list, me } from "./user.controller";
import { isAuthenticated } from "../../utils/auth/authenticated.middleware";
import { requireRole } from "../../utils/auth/require-role.middleware";

const router = Router();

router.get('/', isAuthenticated, requireRole('admin'), list);
router.get('/me', isAuthenticated, me);

export default router;
