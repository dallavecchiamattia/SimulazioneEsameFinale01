"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.CourseModel = void 0;
const pg_core_1 = require("drizzle-orm/pg-core");
// Schema Drizzle della tabella PostgreSQL dei corsi.
exports.CourseModel = (0, pg_core_1.pgTable)('courses', {
    id: (0, pg_core_1.uuid)('id').primaryKey().defaultRandom(),
    title: (0, pg_core_1.text)('title').notNull(),
    description: (0, pg_core_1.text)('description').notNull().default(''),
    category: (0, pg_core_1.text)('category').notNull(),
    durationHours: (0, pg_core_1.numeric)('duration_hours', { precision: 6, scale: 2, mode: 'number' }).notNull(),
    mandatory: (0, pg_core_1.boolean)('mandatory').notNull().default(false),
    active: (0, pg_core_1.boolean)('active').notNull().default(true),
    createdAt: (0, pg_core_1.timestamp)('created_at', { withTimezone: true }).notNull().defaultNow()
});
