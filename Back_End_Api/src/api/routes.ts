import { Router } from "express";
import authRouter from './auth/auth.router';
import userRouter from './user/user.router';
import courseRouter from './course/course.router';
import courseAssignmentRouter from './course-assignment/course-assignment.router';

const router = Router();

router.use('/users', userRouter);
router.use('/corsi', courseRouter);
router.use('/assegnazioni-corsi', courseAssignmentRouter);
router.use(authRouter);

export default router;
