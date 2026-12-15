"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.QueryCourseAssignmentDto = exports.CompleteCourseAssignmentDto = exports.UpdateCourseAssignmentDto = exports.CreateCourseAssignmentDto = void 0;
const class_transformer_1 = require("class-transformer");
const class_validator_1 = require("class-validator");
const pagination_1 = require("../../utils/pagination");
const query_params_1 = require("../../utils/query-params");
const course_assignment_entity_1 = require("./course-assignment.entity");
function isValidDateOnly(value) {
    if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) {
        return false;
    }
    const [year, month, day] = value.split('-').map(Number);
    const date = new Date(Date.UTC(year, month - 1, day));
    return date.getUTCFullYear() === year
        && date.getUTCMonth() === month - 1
        && date.getUTCDate() === day;
}
function IsDateOnly(validationOptions) {
    return function (object, propertyName) {
        (0, class_validator_1.registerDecorator)({
            name: 'isDateOnly',
            target: object.constructor,
            propertyName,
            options: validationOptions,
            validator: {
                validate: isValidDateOnly,
                defaultMessage: () => `${propertyName} must be a valid date in YYYY-MM-DD format`
            }
        });
    };
}
class CreateCourseAssignmentDto {
}
exports.CreateCourseAssignmentDto = CreateCourseAssignmentDto;
__decorate([
    (0, class_validator_1.IsUUID)()
], CreateCourseAssignmentDto.prototype, "courseId", void 0);
__decorate([
    (0, class_validator_1.IsUUID)()
], CreateCourseAssignmentDto.prototype, "employeeId", void 0);
__decorate([
    IsDateOnly(),
    (0, class_validator_1.IsOptional)()
], CreateCourseAssignmentDto.prototype, "assignedAt", void 0);
__decorate([
    IsDateOnly()
], CreateCourseAssignmentDto.prototype, "dueDate", void 0);
class UpdateCourseAssignmentDto {
}
exports.UpdateCourseAssignmentDto = UpdateCourseAssignmentDto;
__decorate([
    (0, class_validator_1.IsUUID)()
], UpdateCourseAssignmentDto.prototype, "courseId", void 0);
__decorate([
    (0, class_validator_1.IsUUID)()
], UpdateCourseAssignmentDto.prototype, "employeeId", void 0);
__decorate([
    IsDateOnly()
], UpdateCourseAssignmentDto.prototype, "assignedAt", void 0);
__decorate([
    IsDateOnly()
], UpdateCourseAssignmentDto.prototype, "dueDate", void 0);
class CompleteCourseAssignmentDto {
}
exports.CompleteCourseAssignmentDto = CompleteCourseAssignmentDto;
__decorate([
    IsDateOnly()
], CompleteCourseAssignmentDto.prototype, "completedAt", void 0);
// Filtri combinabili e paginazione di GET /api/assegnazioni-corsi.
class QueryCourseAssignmentDto extends pagination_1.PaginationQueryDto {
}
exports.QueryCourseAssignmentDto = QueryCourseAssignmentDto;
__decorate([
    (0, class_validator_1.IsUUID)(),
    (0, class_validator_1.IsOptional)()
], QueryCourseAssignmentDto.prototype, "employeeId", void 0);
__decorate([
    (0, class_validator_1.IsUUID)(),
    (0, class_validator_1.IsOptional)()
], QueryCourseAssignmentDto.prototype, "courseId", void 0);
__decorate([
    (0, class_transformer_1.Transform)(query_params_1.toOptionalString),
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.IsOptional)()
], QueryCourseAssignmentDto.prototype, "categoria", void 0);
__decorate([
    (0, class_validator_1.IsIn)(course_assignment_entity_1.COURSE_ASSIGNMENT_STATUSES),
    (0, class_validator_1.IsOptional)()
], QueryCourseAssignmentDto.prototype, "status", void 0);
__decorate([
    IsDateOnly(),
    (0, class_validator_1.IsOptional)()
], QueryCourseAssignmentDto.prototype, "assignedFrom", void 0);
__decorate([
    IsDateOnly(),
    (0, class_validator_1.IsOptional)()
], QueryCourseAssignmentDto.prototype, "assignedTo", void 0);
__decorate([
    IsDateOnly(),
    (0, class_validator_1.IsOptional)()
], QueryCourseAssignmentDto.prototype, "dueFrom", void 0);
__decorate([
    IsDateOnly(),
    (0, class_validator_1.IsOptional)()
], QueryCourseAssignmentDto.prototype, "dueTo", void 0);
__decorate([
    (0, class_transformer_1.Transform)(query_params_1.toOptionalString),
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.IsOptional)()
], QueryCourseAssignmentDto.prototype, "search", void 0);
