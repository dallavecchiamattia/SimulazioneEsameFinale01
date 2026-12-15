"use strict";
var __awaiter = (this && this.__awaiter) || function (thisArg, _arguments, P, generator) {
    function adopt(value) { return value instanceof P ? value : new P(function (resolve) { resolve(value); }); }
    return new (P || (P = Promise))(function (resolve, reject) {
        function fulfilled(value) { try { step(generator.next(value)); } catch (e) { reject(e); } }
        function rejected(value) { try { step(generator["throw"](value)); } catch (e) { reject(e); } }
        function step(result) { result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected); }
        step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.CourseAssignmentService = void 0;
const drizzle_orm_1 = require("drizzle-orm");
const database_1 = require("../../database");
const validation_error_1 = require("../../errors/validation-error");
const not_found_error_1 = require("../../errors/not-found.error");
const course_model_1 = require("../course/course.model");
const user_model_1 = require("../user/user.model");
const course_assignment_model_1 = require("./course-assignment.model");
function invalidField(property, value, message) {
    return new validation_error_1.ValidationError([{
            property,
            value,
            constraints: { [property]: message }
        }]);
}
function todayDateOnly() {
    return new Date().toISOString().slice(0, 10);
}
class CourseAssignmentService {
    find(actor) {
        return __awaiter(this, void 0, void 0, function* () {
            const condition = actor.role === 'admin'
                ? undefined
                : (0, drizzle_orm_1.eq)(course_assignment_model_1.CourseAssignmentModel.employeeId, actor.id);
            const rows = yield database_1.db
                .select()
                .from(course_assignment_model_1.CourseAssignmentModel)
                .where(condition)
                .orderBy((0, drizzle_orm_1.desc)(course_assignment_model_1.CourseAssignmentModel.assignedAt), (0, drizzle_orm_1.desc)(course_assignment_model_1.CourseAssignmentModel.createdAt));
            return rows;
        });
    }
    getById(id, actor) {
        return __awaiter(this, void 0, void 0, function* () {
            var _a;
            const condition = actor.role === 'admin'
                ? (0, drizzle_orm_1.eq)(course_assignment_model_1.CourseAssignmentModel.id, id)
                : (0, drizzle_orm_1.and)((0, drizzle_orm_1.eq)(course_assignment_model_1.CourseAssignmentModel.id, id), (0, drizzle_orm_1.eq)(course_assignment_model_1.CourseAssignmentModel.employeeId, actor.id));
            const rows = yield database_1.db
                .select()
                .from(course_assignment_model_1.CourseAssignmentModel)
                .where(condition)
                .limit(1);
            return (_a = rows[0]) !== null && _a !== void 0 ? _a : null;
        });
    }
    create(data) {
        return __awaiter(this, void 0, void 0, function* () {
            return database_1.db.transaction((tx) => __awaiter(this, void 0, void 0, function* () {
                var _a;
                const [course] = yield tx
                    .select({
                    id: course_model_1.CourseModel.id,
                    title: course_model_1.CourseModel.title,
                    category: course_model_1.CourseModel.category,
                    active: course_model_1.CourseModel.active
                })
                    .from(course_model_1.CourseModel)
                    .where((0, drizzle_orm_1.eq)(course_model_1.CourseModel.id, data.courseId))
                    .limit(1);
                if (!course) {
                    throw new not_found_error_1.NotFoundError();
                }
                if (!course.active) {
                    throw invalidField('courseId', data.courseId, 'course must be active');
                }
                const [employee] = yield tx
                    .select({ id: user_model_1.users.id, role: user_model_1.users.role })
                    .from(user_model_1.users)
                    .where((0, drizzle_orm_1.eq)(user_model_1.users.id, data.employeeId))
                    .limit(1);
                if (!employee) {
                    throw new not_found_error_1.NotFoundError();
                }
                if (employee.role !== 'user') {
                    throw invalidField('employeeId', data.employeeId, 'employee must have role user');
                }
                const assignedAt = (_a = data.assignedAt) !== null && _a !== void 0 ? _a : todayDateOnly();
                if (data.dueDate < assignedAt) {
                    throw invalidField('dueDate', data.dueDate, 'dueDate must be greater than or equal to assignedAt');
                }
                const [created] = yield tx
                    .insert(course_assignment_model_1.CourseAssignmentModel)
                    .values({
                    courseId: course.id,
                    employeeId: employee.id,
                    assignedAt,
                    dueDate: data.dueDate,
                    status: 'Assegnato',
                    completedAt: null,
                    courseTitleSnapshot: course.title,
                    courseCategorySnapshot: course.category
                })
                    .returning();
                return created;
            }));
        });
    }
    update(id, data) {
        return __awaiter(this, void 0, void 0, function* () {
            return database_1.db.transaction((tx) => __awaiter(this, void 0, void 0, function* () {
                const [existing] = yield tx
                    .select()
                    .from(course_assignment_model_1.CourseAssignmentModel)
                    .where((0, drizzle_orm_1.eq)(course_assignment_model_1.CourseAssignmentModel.id, id))
                    .limit(1);
                if (!existing) {
                    return null;
                }
                const [course] = yield tx
                    .select({
                    id: course_model_1.CourseModel.id,
                    title: course_model_1.CourseModel.title,
                    category: course_model_1.CourseModel.category,
                    active: course_model_1.CourseModel.active
                })
                    .from(course_model_1.CourseModel)
                    .where((0, drizzle_orm_1.eq)(course_model_1.CourseModel.id, data.courseId))
                    .limit(1);
                if (!course) {
                    throw new not_found_error_1.NotFoundError();
                }
                if (!course.active) {
                    throw invalidField('courseId', data.courseId, 'course must be active');
                }
                const [employee] = yield tx
                    .select({ id: user_model_1.users.id, role: user_model_1.users.role })
                    .from(user_model_1.users)
                    .where((0, drizzle_orm_1.eq)(user_model_1.users.id, data.employeeId))
                    .limit(1);
                if (!employee) {
                    throw new not_found_error_1.NotFoundError();
                }
                if (employee.role !== 'user') {
                    throw invalidField('employeeId', data.employeeId, 'employee must have role user');
                }
                if (data.dueDate < data.assignedAt) {
                    throw invalidField('dueDate', data.dueDate, 'dueDate must be greater than or equal to assignedAt');
                }
                if (existing.status === 'Completato' && existing.completedAt && data.assignedAt > existing.completedAt) {
                    throw invalidField('assignedAt', data.assignedAt, 'assignedAt must be less than or equal to completedAt');
                }
                const [updated] = yield tx
                    .update(course_assignment_model_1.CourseAssignmentModel)
                    .set({
                    courseId: course.id,
                    employeeId: employee.id,
                    assignedAt: data.assignedAt,
                    dueDate: data.dueDate,
                    courseTitleSnapshot: course.title,
                    courseCategorySnapshot: course.category
                })
                    .where((0, drizzle_orm_1.eq)(course_assignment_model_1.CourseAssignmentModel.id, id))
                    .returning();
                return updated !== null && updated !== void 0 ? updated : null;
            }));
        });
    }
    complete(id, completedAt, actor) {
        return __awaiter(this, void 0, void 0, function* () {
            return database_1.db.transaction((tx) => __awaiter(this, void 0, void 0, function* () {
                const condition = actor.role === 'admin'
                    ? (0, drizzle_orm_1.eq)(course_assignment_model_1.CourseAssignmentModel.id, id)
                    : (0, drizzle_orm_1.and)((0, drizzle_orm_1.eq)(course_assignment_model_1.CourseAssignmentModel.id, id), (0, drizzle_orm_1.eq)(course_assignment_model_1.CourseAssignmentModel.employeeId, actor.id));
                const [existing] = yield tx
                    .select()
                    .from(course_assignment_model_1.CourseAssignmentModel)
                    .where(condition)
                    .limit(1);
                if (!existing) {
                    return null;
                }
                if (existing.status === 'Annullato') {
                    throw invalidField('status', existing.status, 'a cancelled assignment cannot be completed');
                }
                if (completedAt < existing.assignedAt) {
                    throw invalidField('completedAt', completedAt, 'completedAt must be greater than or equal to assignedAt');
                }
                if (existing.status === 'Completato') {
                    if (existing.completedAt === completedAt) {
                        return existing;
                    }
                    throw invalidField('status', existing.status, 'assignment is already completed');
                }
                const [updated] = yield tx
                    .update(course_assignment_model_1.CourseAssignmentModel)
                    .set({ status: 'Completato', completedAt })
                    .where((0, drizzle_orm_1.eq)(course_assignment_model_1.CourseAssignmentModel.id, id))
                    .returning();
                return updated !== null && updated !== void 0 ? updated : null;
            }));
        });
    }
    cancel(id) {
        return __awaiter(this, void 0, void 0, function* () {
            return database_1.db.transaction((tx) => __awaiter(this, void 0, void 0, function* () {
                const [existing] = yield tx
                    .select()
                    .from(course_assignment_model_1.CourseAssignmentModel)
                    .where((0, drizzle_orm_1.eq)(course_assignment_model_1.CourseAssignmentModel.id, id))
                    .limit(1);
                if (!existing) {
                    return null;
                }
                if (existing.status === 'Completato') {
                    throw invalidField('status', existing.status, 'a completed assignment cannot be cancelled');
                }
                if (existing.status === 'Annullato') {
                    return existing;
                }
                const [updated] = yield tx
                    .update(course_assignment_model_1.CourseAssignmentModel)
                    .set({ status: 'Annullato', completedAt: null })
                    .where((0, drizzle_orm_1.eq)(course_assignment_model_1.CourseAssignmentModel.id, id))
                    .returning();
                return updated !== null && updated !== void 0 ? updated : null;
            }));
        });
    }
    remove(id) {
        return __awaiter(this, void 0, void 0, function* () {
            const rows = yield database_1.db
                .delete(course_assignment_model_1.CourseAssignmentModel)
                .where((0, drizzle_orm_1.eq)(course_assignment_model_1.CourseAssignmentModel.id, id))
                .returning({ id: course_assignment_model_1.CourseAssignmentModel.id });
            return rows.length > 0;
        });
    }
}
exports.CourseAssignmentService = CourseAssignmentService;
exports.default = new CourseAssignmentService();
