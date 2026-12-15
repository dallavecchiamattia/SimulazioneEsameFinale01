"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.CourseAssignmentModel = void 0;
const drizzle_orm_1 = require("drizzle-orm");
const pg_core_1 = require("drizzle-orm/pg-core");
const course_model_1 = require("../course/course.model");
const user_model_1 = require("../user/user.model");
// Schema Drizzle della tabella PostgreSQL course_assignments.
exports.CourseAssignmentModel = (0, pg_core_1.pgTable)('course_assignments', {
    id: (0, pg_core_1.uuid)('id').primaryKey().defaultRandom(),
    courseId: (0, pg_core_1.uuid)('course_id').references(() => course_model_1.CourseModel.id, { onDelete: 'set null' }),
    employeeId: (0, pg_core_1.uuid)('employee_id').notNull().references(() => user_model_1.users.id, { onDelete: 'restrict' }),
    assignedAt: (0, pg_core_1.date)('assigned_at', { mode: 'string' }).notNull().default((0, drizzle_orm_1.sql) `CURRENT_DATE`),
    dueDate: (0, pg_core_1.date)('due_date', { mode: 'string' }).notNull(),
    status: (0, pg_core_1.text)('status').$type().notNull().default('Assegnato'),
    completedAt: (0, pg_core_1.date)('completed_at', { mode: 'string' }),
    courseTitleSnapshot: (0, pg_core_1.text)('course_title_snapshot').notNull(),
    courseCategorySnapshot: (0, pg_core_1.text)('course_category_snapshot').notNull(),
    createdAt: (0, pg_core_1.timestamp)('created_at', { withTimezone: true }).notNull().defaultNow()
}, (table) => [
    (0, pg_core_1.check)('course_assignments_due_date_check', (0, drizzle_orm_1.sql) `${table.dueDate} >= ${table.assignedAt}`),
    (0, pg_core_1.check)('course_assignments_completed_at_check', (0, drizzle_orm_1.sql) `${table.completedAt} IS NULL OR ${table.completedAt} >= ${table.assignedAt}`),
    (0, pg_core_1.check)('course_assignments_status_check', (0, drizzle_orm_1.sql) `${table.status} IN ('Assegnato', 'Completato', 'Scaduto', 'Annullato')`),
    (0, pg_core_1.check)('course_assignments_completed_status_check', (0, drizzle_orm_1.sql) `${table.status} <> 'Completato' OR ${table.completedAt} IS NOT NULL`)
]);
