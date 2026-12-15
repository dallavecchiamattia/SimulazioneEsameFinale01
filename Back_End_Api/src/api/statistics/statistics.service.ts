import { and, count, eq, gte, lt, SQL, sql } from "drizzle-orm";
import { db } from "../../database";
import { CourseAssignmentModel } from "../course-assignment/course-assignment.model";
import { QueryAcademyStatisticsDto } from "./statistics.dto";
import { AcademyCompletionReport } from "./statistics.entity";

// Primo giorno del mese indicato e del mese successivo (YYYY-MM-DD), senza Date/fusi orari.
function monthBounds(mese: string): { start: string; end: string } {
  const [year, month] = mese.split('-').map(Number);
  const nextYear = month === 12 ? year + 1 : year;
  const nextMonth = month === 12 ? 1 : month + 1;
  return {
    start: `${mese}-01`,
    end: `${nextYear}-${String(nextMonth).padStart(2, '0')}-01`
  };
}

export class StatisticsService {

  // Conteggi e percentuale calcolati interamente nel database con una sola query aggregata.
  // Assegnazioni del mese: assigned_at nel mese; categoria: course_category_snapshot,
  // cosi' la statistica resta corretta anche se il corso viene modificato o eliminato.
  async academyCompletion(filters: QueryAcademyStatisticsDto): Promise<AcademyCompletionReport[]> {
    const { mese, categoria } = filters;
    const { start, end } = monthBounds(mese);

    const conditions: SQL[] = [
      gte(CourseAssignmentModel.assignedAt, start),
      lt(CourseAssignmentModel.assignedAt, end)
    ];
    if (categoria !== undefined) {
      conditions.push(sql`lower(${CourseAssignmentModel.courseCategorySnapshot}) = lower(${categoria})`);
    }

    const completed = sql`count(*) filter (where ${eq(CourseAssignmentModel.status, 'Completato')})`;
    const [row] = await db
      .select({
        numeroAssegnazioni: count(),
        numeroCompletamenti: completed.mapWith(Number),
        percentualeCompletamento:
          sql`coalesce(round(100.0 * ${completed} / nullif(count(*), 0), 2), 0)`.mapWith(Number)
      })
      .from(CourseAssignmentModel)
      .where(and(...conditions));

    return [{
      mese,
      categoria: categoria ?? null,
      numeroAssegnazioni: row.numeroAssegnazioni,
      numeroCompletamenti: row.numeroCompletamenti,
      percentualeCompletamento: row.percentualeCompletamento
    }];
  }

}

export default new StatisticsService();
