import { and, count, desc, eq, gte, ilike, lt, lte, SQL, sql } from "drizzle-orm";
import { db } from "../../database";
import { ValidationError } from "../../errors/validation-error";
import { NotFoundError } from "../../errors/not-found.error";
import { ForbiddenError } from "../../errors/forbidden.error";
import { Paginated, pageOffset, paginated } from "../../utils/pagination";
import { containsPattern } from "../../utils/query-params";
import { CourseModel } from "../course/course.model";
import { users } from "../user/user.model";
import { User } from "../user/user.entity";
import { CourseAssignment, CourseAssignmentDetail } from "./course-assignment.entity";
import { CourseAssignmentModel } from "./course-assignment.model";
import { QueryCourseAssignmentDto } from "./course-assignment.dto";

type AssignmentActor = Pick<User, 'id' | 'role'>;

export type CreateCourseAssignmentData = {
  courseId: string;
  employeeId: string;
  assignedAt?: string;
  dueDate: string;
};

export type UpdateCourseAssignmentData = {
  courseId: string;
  employeeId: string;
  assignedAt: string;
  dueDate: string;
};

function invalidField(property: string, value: unknown, message: string): ValidationError {
  return new ValidationError([{
    property,
    value,
    constraints: { [property]: message }
  } as any]);
}

// Colonne dell'assegnazione + dati dal corso (LEFT JOIN) e dal dipendente.
const detailColumns = {
  id: CourseAssignmentModel.id,
  courseId: CourseAssignmentModel.courseId,
  employeeId: CourseAssignmentModel.employeeId,
  assignedAt: CourseAssignmentModel.assignedAt,
  dueDate: CourseAssignmentModel.dueDate,
  status: CourseAssignmentModel.status,
  completedAt: CourseAssignmentModel.completedAt,
  courseTitleSnapshot: CourseAssignmentModel.courseTitleSnapshot,
  courseCategorySnapshot: CourseAssignmentModel.courseCategorySnapshot,
  createdAt: CourseAssignmentModel.createdAt,
  courseDurationHours: CourseModel.durationHours,
  employeeFullName: sql<string>`${users.firstName} || ' ' || ${users.lastName}`
};

function todayDateOnly(): string {
  return new Date().toISOString().slice(0, 10);
}

export class CourseAssignmentService {

  async find(filters: QueryCourseAssignmentDto, actor: AssignmentActor): Promise<Paginated<CourseAssignmentDetail>> {
    const {
      employeeId, courseId, categoria, status,
      assignedFrom, assignedTo, dueFrom, dueTo,
      search, page, limit
    } = filters;
    const conditions: SQL[] = [];

    // Vincolo di proprieta': un utente non admin vede solo le proprie assegnazioni
    // e non puo' chiedere quelle di un altro dipendente tramite employeeId.
    if (actor.role === 'admin') {
      if (employeeId !== undefined) {
        conditions.push(eq(CourseAssignmentModel.employeeId, employeeId));
      }
    } else {
      if (employeeId !== undefined && employeeId !== actor.id) {
        throw new ForbiddenError();
      }
      conditions.push(eq(CourseAssignmentModel.employeeId, actor.id));
    }

    if (courseId !== undefined) {
      conditions.push(eq(CourseAssignmentModel.courseId, courseId));
    }
    if (categoria !== undefined) {
      conditions.push(sql`lower(${CourseAssignmentModel.courseCategorySnapshot}) = lower(${categoria})`);
    }
    if (status !== undefined) {
      conditions.push(eq(CourseAssignmentModel.status, status));
    }
    if (assignedFrom !== undefined) {
      conditions.push(gte(CourseAssignmentModel.assignedAt, assignedFrom));
    }
    if (assignedTo !== undefined) {
      conditions.push(lte(CourseAssignmentModel.assignedAt, assignedTo));
    }
    if (dueFrom !== undefined) {
      conditions.push(gte(CourseAssignmentModel.dueDate, dueFrom));
    }
    if (dueTo !== undefined) {
      conditions.push(lte(CourseAssignmentModel.dueDate, dueTo));
    }
    if (search !== undefined) {
      conditions.push(ilike(CourseAssignmentModel.courseTitleSnapshot, containsPattern(search)));
    }

    // Stesse condizioni (filtri + autorizzazione) per dati e conteggio totale.
    const where = and(...conditions);
    const [rows, [{ totalItems }]] = await Promise.all([
      db
        .select(detailColumns)
        .from(CourseAssignmentModel)
        .leftJoin(CourseModel, eq(CourseModel.id, CourseAssignmentModel.courseId))
        .innerJoin(users, eq(users.id, CourseAssignmentModel.employeeId))
        .where(where)
        .orderBy(
          desc(CourseAssignmentModel.assignedAt),
          desc(CourseAssignmentModel.createdAt),
          desc(CourseAssignmentModel.id))
        .limit(limit)
        .offset(pageOffset(page, limit)),
      db
        .select({ totalItems: count() })
        .from(CourseAssignmentModel)
        .where(where)
    ]);
    return paginated(rows, page, limit, totalItems);
  }

  async getById(id: string, actor: AssignmentActor): Promise<CourseAssignmentDetail | null> {
    const condition = actor.role === 'admin'
      ? eq(CourseAssignmentModel.id, id)
      : and(eq(CourseAssignmentModel.id, id), eq(CourseAssignmentModel.employeeId, actor.id));
    const rows = await db
      .select(detailColumns)
      .from(CourseAssignmentModel)
      .leftJoin(CourseModel, eq(CourseModel.id, CourseAssignmentModel.courseId))
      .innerJoin(users, eq(users.id, CourseAssignmentModel.employeeId))
      .where(condition)
      .limit(1);
    return rows[0] ?? null;
  }

  async create(data: CreateCourseAssignmentData): Promise<CourseAssignment> {
    return db.transaction(async (tx) => {
      const [course] = await tx
        .select({
          id: CourseModel.id,
          title: CourseModel.title,
          category: CourseModel.category,
          active: CourseModel.active
        })
        .from(CourseModel)
        .where(eq(CourseModel.id, data.courseId))
        .limit(1);
      if (!course) {
        throw new NotFoundError();
      }
      if (!course.active) {
        throw invalidField('courseId', data.courseId, 'course must be active');
      }

      const [employee] = await tx
        .select({ id: users.id, role: users.role })
        .from(users)
        .where(eq(users.id, data.employeeId))
        .limit(1);
      if (!employee) {
        throw new NotFoundError();
      }
      if (employee.role !== 'user') {
        throw invalidField('employeeId', data.employeeId, 'employee must have role user');
      }

      const assignedAt = data.assignedAt ?? todayDateOnly();
      if (data.dueDate < assignedAt) {
        throw invalidField('dueDate', data.dueDate, 'dueDate must be greater than or equal to assignedAt');
      }

      const [created] = await tx
        .insert(CourseAssignmentModel)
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
    });
  }

  async update(id: string, data: UpdateCourseAssignmentData): Promise<CourseAssignment | null> {
    return db.transaction(async (tx) => {
      const [existing] = await tx
        .select()
        .from(CourseAssignmentModel)
        .where(eq(CourseAssignmentModel.id, id))
        .limit(1);
      if (!existing) {
        return null;
      }

      const [course] = await tx
        .select({
          id: CourseModel.id,
          title: CourseModel.title,
          category: CourseModel.category,
          active: CourseModel.active
        })
        .from(CourseModel)
        .where(eq(CourseModel.id, data.courseId))
        .limit(1);
      if (!course) {
        throw new NotFoundError();
      }
      if (!course.active) {
        throw invalidField('courseId', data.courseId, 'course must be active');
      }

      const [employee] = await tx
        .select({ id: users.id, role: users.role })
        .from(users)
        .where(eq(users.id, data.employeeId))
        .limit(1);
      if (!employee) {
        throw new NotFoundError();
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

      const [updated] = await tx
        .update(CourseAssignmentModel)
        .set({
          courseId: course.id,
          employeeId: employee.id,
          assignedAt: data.assignedAt,
          dueDate: data.dueDate,
          courseTitleSnapshot: course.title,
          courseCategorySnapshot: course.category
        })
        .where(eq(CourseAssignmentModel.id, id))
        .returning();
      return updated ?? null;
    });
  }

  async complete(id: string, completedAt: string, actor: AssignmentActor): Promise<CourseAssignment | null> {
    return db.transaction(async (tx) => {
      const condition = actor.role === 'admin'
        ? eq(CourseAssignmentModel.id, id)
        : and(eq(CourseAssignmentModel.id, id), eq(CourseAssignmentModel.employeeId, actor.id));
      const [existing] = await tx
        .select()
        .from(CourseAssignmentModel)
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

      const [updated] = await tx
        .update(CourseAssignmentModel)
        .set({ status: 'Completato', completedAt })
        .where(eq(CourseAssignmentModel.id, id))
        .returning();
      return updated ?? null;
    });
  }

  async cancel(id: string): Promise<CourseAssignment | null> {
    return db.transaction(async (tx) => {
      const [existing] = await tx
        .select()
        .from(CourseAssignmentModel)
        .where(eq(CourseAssignmentModel.id, id))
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

      const [updated] = await tx
        .update(CourseAssignmentModel)
        .set({ status: 'Annullato', completedAt: null })
        .where(eq(CourseAssignmentModel.id, id))
        .returning();
      return updated ?? null;
    });
  }

  // Task 9: porta a 'Scaduto' le assegnazioni 'Assegnato' con due_date gia' passata
  // (data attuale > due_date: se la scadenza e' oggi restano 'Assegnato').
  // Il confronto avviene nel database tra DATE (due_date) e CURRENT_DATE, la stessa
  // data usata come default di assigned_at: nessun problema di fuso orario JS.
  // Idempotente: tocca solo righe ancora 'Assegnato'; completed_at non viene modificato.
  // Restituisce il numero di assegnazioni aggiornate.
  async expireOverdue(): Promise<number> {
    const rows = await db
      .update(CourseAssignmentModel)
      .set({ status: 'Scaduto' })
      .where(and(
        eq(CourseAssignmentModel.status, 'Assegnato'),
        lt(CourseAssignmentModel.dueDate, sql`CURRENT_DATE`)
      ))
      .returning({ id: CourseAssignmentModel.id });
    return rows.length;
  }

  async remove(id: string): Promise<boolean> {
    const rows = await db
      .delete(CourseAssignmentModel)
      .where(eq(CourseAssignmentModel.id, id))
      .returning({ id: CourseAssignmentModel.id });
    return rows.length > 0;
  }

}

export default new CourseAssignmentService();
