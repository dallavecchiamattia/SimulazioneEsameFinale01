import { sql } from "drizzle-orm";
import { check, date, pgTable, text, timestamp, uuid } from "drizzle-orm/pg-core";
import { CourseModel } from "../course/course.model";
import { users } from "../user/user.model";
import { CourseAssignmentStatus } from "./course-assignment.entity";

// Schema Drizzle della tabella PostgreSQL course_assignments.
export const CourseAssignmentModel = pgTable('course_assignments', {
  id: uuid('id').primaryKey().defaultRandom(),
  courseId: uuid('course_id').references(() => CourseModel.id, { onDelete: 'set null' }),
  employeeId: uuid('employee_id').notNull().references(() => users.id, { onDelete: 'restrict' }),
  assignedAt: date('assigned_at', { mode: 'string' }).notNull().default(sql`CURRENT_DATE`),
  dueDate: date('due_date', { mode: 'string' }).notNull(),
  status: text('status').$type<CourseAssignmentStatus>().notNull().default('Assegnato'),
  completedAt: date('completed_at', { mode: 'string' }),
  courseTitleSnapshot: text('course_title_snapshot').notNull(),
  courseCategorySnapshot: text('course_category_snapshot').notNull(),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow()
}, (table) => [
  check('course_assignments_due_date_check', sql`${table.dueDate} >= ${table.assignedAt}`),
  check('course_assignments_completed_at_check', sql`${table.completedAt} IS NULL OR ${table.completedAt} >= ${table.assignedAt}`),
  check('course_assignments_status_check', sql`${table.status} IN ('Assegnato', 'Completato', 'Scaduto', 'Annullato')`),
  check('course_assignments_completed_status_check', sql`${table.status} <> 'Completato' OR ${table.completedAt} IS NOT NULL`)
]);

export type CourseAssignmentRow = typeof CourseAssignmentModel.$inferSelect;
