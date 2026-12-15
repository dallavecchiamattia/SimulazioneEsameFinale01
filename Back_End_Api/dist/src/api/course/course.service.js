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
exports.CourseService = void 0;
const drizzle_orm_1 = require("drizzle-orm");
const database_1 = require("../../database");
const pagination_1 = require("../../utils/pagination");
const query_params_1 = require("../../utils/query-params");
const validation_error_1 = require("../../errors/validation-error");
const course_assignment_model_1 = require("../course-assignment/course-assignment.model");
const course_model_1 = require("./course.model");
class CourseService {
    // onlyActive = true per gli utenti non admin: vedono solo corsi attivi e il
    // parametro "active" viene ignorato, cosi' non possono ottenere corsi disattivati.
    find(filters, onlyActive) {
        return __awaiter(this, void 0, void 0, function* () {
            const { search, categoria, active, mandatory, page, limit } = filters;
            const conditions = [];
            if (onlyActive) {
                conditions.push((0, drizzle_orm_1.eq)(course_model_1.CourseModel.active, true));
            }
            else if (active !== undefined) {
                conditions.push((0, drizzle_orm_1.eq)(course_model_1.CourseModel.active, active));
            }
            if (mandatory !== undefined) {
                conditions.push((0, drizzle_orm_1.eq)(course_model_1.CourseModel.mandatory, mandatory));
            }
            if (categoria !== undefined) {
                conditions.push((0, drizzle_orm_1.sql) `lower(${course_model_1.CourseModel.category}) = lower(${categoria})`);
            }
            if (search !== undefined) {
                const pattern = (0, query_params_1.containsPattern)(search);
                conditions.push((0, drizzle_orm_1.or)((0, drizzle_orm_1.ilike)(course_model_1.CourseModel.title, pattern), (0, drizzle_orm_1.ilike)(course_model_1.CourseModel.description, pattern)));
            }
            // Stesse condizioni per dati e conteggio totale.
            const where = (0, drizzle_orm_1.and)(...conditions);
            const [rows, [{ totalItems }]] = yield Promise.all([
                database_1.db
                    .select()
                    .from(course_model_1.CourseModel)
                    .where(where)
                    .orderBy((0, drizzle_orm_1.asc)(course_model_1.CourseModel.title), (0, drizzle_orm_1.asc)(course_model_1.CourseModel.id))
                    .limit(limit)
                    .offset((0, pagination_1.pageOffset)(page, limit)),
                database_1.db
                    .select({ totalItems: (0, drizzle_orm_1.count)() })
                    .from(course_model_1.CourseModel)
                    .where(where)
            ]);
            return (0, pagination_1.paginated)(rows, page, limit, totalItems);
        });
    }
    getById(id_1) {
        return __awaiter(this, arguments, void 0, function* (id, onlyActive = false) {
            var _a;
            const condition = onlyActive
                ? (0, drizzle_orm_1.and)((0, drizzle_orm_1.eq)(course_model_1.CourseModel.id, id), (0, drizzle_orm_1.eq)(course_model_1.CourseModel.active, true))
                : (0, drizzle_orm_1.eq)(course_model_1.CourseModel.id, id);
            const rows = yield database_1.db
                .select()
                .from(course_model_1.CourseModel)
                .where(condition)
                .limit(1);
            return (_a = rows[0]) !== null && _a !== void 0 ? _a : null;
        });
    }
    create(data) {
        return __awaiter(this, void 0, void 0, function* () {
            const rows = yield database_1.db
                .insert(course_model_1.CourseModel)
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
        });
    }
    update(id, data) {
        return __awaiter(this, void 0, void 0, function* () {
            var _a;
            const rows = yield database_1.db
                .update(course_model_1.CourseModel)
                .set({
                title: data.title,
                description: data.description,
                category: data.category,
                durationHours: data.durationHours,
                mandatory: data.mandatory
            })
                .where((0, drizzle_orm_1.eq)(course_model_1.CourseModel.id, id))
                .returning();
            return (_a = rows[0]) !== null && _a !== void 0 ? _a : null;
        });
    }
    deactivate(id) {
        return __awaiter(this, void 0, void 0, function* () {
            var _a;
            const rows = yield database_1.db
                .update(course_model_1.CourseModel)
                .set({ active: false })
                .where((0, drizzle_orm_1.eq)(course_model_1.CourseModel.id, id))
                .returning();
            return (_a = rows[0]) !== null && _a !== void 0 ? _a : null;
        });
    }
    // Un corso con assegnazioni collegate non puo' essere eliminato: va disattivato.
    remove(id) {
        return __awaiter(this, void 0, void 0, function* () {
            const [{ linked }] = yield database_1.db
                .select({ linked: (0, drizzle_orm_1.count)() })
                .from(course_assignment_model_1.CourseAssignmentModel)
                .where((0, drizzle_orm_1.eq)(course_assignment_model_1.CourseAssignmentModel.courseId, id));
            if (linked > 0) {
                throw new validation_error_1.ValidationError([{
                        property: 'id',
                        value: id,
                        constraints: {
                            id: 'Il corso non può essere eliminato perché ha assegnazioni collegate.'
                        }
                    }]);
            }
            const rows = yield database_1.db
                .delete(course_model_1.CourseModel)
                .where((0, drizzle_orm_1.eq)(course_model_1.CourseModel.id, id))
                .returning({ id: course_model_1.CourseModel.id });
            return rows.length > 0;
        });
    }
}
exports.CourseService = CourseService;
exports.default = new CourseService();
