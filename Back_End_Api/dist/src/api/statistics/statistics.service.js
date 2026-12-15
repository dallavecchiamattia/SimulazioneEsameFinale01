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
exports.StatisticsService = void 0;
const drizzle_orm_1 = require("drizzle-orm");
const database_1 = require("../../database");
const course_assignment_model_1 = require("../course-assignment/course-assignment.model");
// Primo giorno del mese indicato e del mese successivo (YYYY-MM-DD), senza Date/fusi orari.
function monthBounds(mese) {
    const [year, month] = mese.split('-').map(Number);
    const nextYear = month === 12 ? year + 1 : year;
    const nextMonth = month === 12 ? 1 : month + 1;
    return {
        start: `${mese}-01`,
        end: `${nextYear}-${String(nextMonth).padStart(2, '0')}-01`
    };
}
class StatisticsService {
    // Conteggi e percentuale calcolati interamente nel database con una sola query aggregata.
    // Assegnazioni del mese: assigned_at nel mese; categoria: course_category_snapshot,
    // cosi' la statistica resta corretta anche se il corso viene modificato o eliminato.
    academyCompletion(filters) {
        return __awaiter(this, void 0, void 0, function* () {
            const { mese, categoria } = filters;
            const { start, end } = monthBounds(mese);
            const conditions = [
                (0, drizzle_orm_1.gte)(course_assignment_model_1.CourseAssignmentModel.assignedAt, start),
                (0, drizzle_orm_1.lt)(course_assignment_model_1.CourseAssignmentModel.assignedAt, end)
            ];
            if (categoria !== undefined) {
                conditions.push((0, drizzle_orm_1.sql) `lower(${course_assignment_model_1.CourseAssignmentModel.courseCategorySnapshot}) = lower(${categoria})`);
            }
            const completed = (0, drizzle_orm_1.sql) `count(*) filter (where ${(0, drizzle_orm_1.eq)(course_assignment_model_1.CourseAssignmentModel.status, 'Completato')})`;
            const [row] = yield database_1.db
                .select({
                numeroAssegnazioni: (0, drizzle_orm_1.count)(),
                numeroCompletamenti: completed.mapWith(Number),
                percentualeCompletamento: (0, drizzle_orm_1.sql) `coalesce(round(100.0 * ${completed} / nullif(count(*), 0), 2), 0)`.mapWith(Number)
            })
                .from(course_assignment_model_1.CourseAssignmentModel)
                .where((0, drizzle_orm_1.and)(...conditions));
            return [{
                    mese,
                    categoria: categoria !== null && categoria !== void 0 ? categoria : null,
                    numeroAssegnazioni: row.numeroAssegnazioni,
                    numeroCompletamenti: row.numeroCompletamenti,
                    percentualeCompletamento: row.percentualeCompletamento
                }];
        });
    }
}
exports.StatisticsService = StatisticsService;
exports.default = new StatisticsService();
