import { and, asc, count, eq, ilike, or, SQL, sql } from "drizzle-orm";
import { db } from "../../database";
import { Paginated, pageOffset, paginated } from "../../utils/pagination";
import { containsPattern } from "../../utils/query-params";
import { ValidationError } from "../../errors/validation-error";
import { CourseAssignmentModel } from "../course-assignment/course-assignment.model";
import { Course } from "./course.entity";
import { CourseModel } from "./course.model";
import { QueryCourseDto } from "./course.dto";

type CourseData = Omit<Course, 'id' | 'active' | 'createdAt'>;

export class CourseService {

  // onlyActive = true per gli utenti non admin: vedono solo corsi attivi e il
  // parametro "active" viene ignorato, cosi' non possono ottenere corsi disattivati.
  async find(filters: QueryCourseDto, onlyActive: boolean): Promise<Paginated<Course>> {
    const { search, categoria, active, mandatory, page, limit } = filters;
    const conditions: SQL[] = [];

    if (onlyActive) {
      conditions.push(eq(CourseModel.active, true));
    } else if (active !== undefined) {
      conditions.push(eq(CourseModel.active, active));
    }
    if (mandatory !== undefined) {
      conditions.push(eq(CourseModel.mandatory, mandatory));
    }
    if (categoria !== undefined) {
      conditions.push(sql`lower(${CourseModel.category}) = lower(${categoria})`);
    }
    if (search !== undefined) {
      const pattern = containsPattern(search);
      conditions.push(or(ilike(CourseModel.title, pattern), ilike(CourseModel.description, pattern))!);
    }

    // Stesse condizioni per dati e conteggio totale.
    const where = and(...conditions);
    const [rows, [{ totalItems }]] = await Promise.all([
      db
        .select()
        .from(CourseModel)
        .where(where)
        .orderBy(asc(CourseModel.title), asc(CourseModel.id))
        .limit(limit)
        .offset(pageOffset(page, limit)),
      db
        .select({ totalItems: count() })
        .from(CourseModel)
        .where(where)
    ]);
    return paginated(rows, page, limit, totalItems);
  }

  async getById(id: string, onlyActive: boolean = false): Promise<Course | null> {
    const condition = onlyActive
      ? and(eq(CourseModel.id, id), eq(CourseModel.active, true))
      : eq(CourseModel.id, id);
    const rows = await db
      .select()
      .from(CourseModel)
      .where(condition)
      .limit(1);
    return rows[0] ?? null;
  }

  async create(data: CourseData): Promise<Course> {
    const rows = await db
      .insert(CourseModel)
      .values({
        title: data.title,
        description: data.description,
        category: data.category,
        durationHours: data.durationHours,
        mandatory: data.mandatory,
        active: true
      })
      .returning();
    return rows[0];
  }

  async update(id: string, data: CourseData): Promise<Course | null> {
    const rows = await db
      .update(CourseModel)
      .set({
        title: data.title,
        description: data.description,
        category: data.category,
        durationHours: data.durationHours,
        mandatory: data.mandatory
      })
      .where(eq(CourseModel.id, id))
      .returning();
    return rows[0] ?? null;
  }

  async deactivate(id: string): Promise<Course | null> {
    const rows = await db
      .update(CourseModel)
      .set({ active: false })
      .where(eq(CourseModel.id, id))
      .returning();
    return rows[0] ?? null;
  }

  // Un corso con assegnazioni collegate non puo' essere eliminato: va disattivato.
  async remove(id: string): Promise<boolean> {
    const [{ linked }] = await db
      .select({ linked: count() })
      .from(CourseAssignmentModel)
      .where(eq(CourseAssignmentModel.courseId, id));
    if (linked > 0) {
      throw new ValidationError([{
        property: 'id',
        value: id,
        constraints: {
          id: 'Il corso non può essere eliminato perché ha assegnazioni collegate.'
        }
      } as any]);
    }
    const rows = await db
      .delete(CourseModel)
      .where(eq(CourseModel.id, id))
      .returning({ id: CourseModel.id });
    return rows.length > 0;
  }

}

export default new CourseService();
