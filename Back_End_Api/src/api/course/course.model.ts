import { boolean, numeric, pgTable, text, timestamp, uuid } from "drizzle-orm/pg-core";

// Schema Drizzle della tabella PostgreSQL dei corsi.
export const CourseModel = pgTable('courses', {
  id: uuid('id').primaryKey().defaultRandom(),
  title: text('title').notNull(),
  description: text('description').notNull().default(''),
  category: text('category').notNull(),
  durationHours: numeric('duration_hours', { precision: 6, scale: 2, mode: 'number' }).notNull(),
  mandatory: boolean('mandatory').notNull().default(false),
  active: boolean('active').notNull().default(true),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow()
});

export type CourseRow = typeof CourseModel.$inferSelect;
