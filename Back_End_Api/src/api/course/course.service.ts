import { and, asc, eq } from "drizzle-orm";
import { db } from "../../database";
import { Course } from "./course.entity";
import { CourseModel } from "./course.model";

type CourseData = Omit<Course, 'id' | 'active' | 'createdAt'>;

export class CourseService {

  async find(onlyActive: boolean): Promise<Course[]> {
    const rows = await db
      .select()
      .from(CourseModel)
      .where(onlyActive ? eq(CourseModel.active, true) : undefined)
      .orderBy(asc(CourseModel.title));
    return rows;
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

  async remove(id: string): Promise<boolean> {
    const rows = await db
      .delete(CourseModel)
      .where(eq(CourseModel.id, id))
      .returning({ id: CourseModel.id });
    return rows.length > 0;
  }

}

export default new CourseService();
