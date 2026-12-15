"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.QueryCourseDto = exports.UpdateCourseDto = exports.CreateCourseDto = void 0;
const class_transformer_1 = require("class-transformer");
const class_validator_1 = require("class-validator");
const pagination_1 = require("../../utils/pagination");
const query_params_1 = require("../../utils/query-params");
const trimString = ({ value }) => typeof value === 'string' ? value.trim() : value;
class CreateCourseDto {
}
exports.CreateCourseDto = CreateCourseDto;
__decorate([
    (0, class_transformer_1.Transform)(trimString),
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.IsNotEmpty)()
], CreateCourseDto.prototype, "title", void 0);
__decorate([
    (0, class_transformer_1.Transform)(trimString),
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.IsOptional)()
], CreateCourseDto.prototype, "description", void 0);
__decorate([
    (0, class_transformer_1.Transform)(trimString),
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.IsNotEmpty)()
], CreateCourseDto.prototype, "category", void 0);
__decorate([
    (0, class_validator_1.IsNumber)({ allowNaN: false, allowInfinity: false }),
    (0, class_validator_1.IsPositive)()
], CreateCourseDto.prototype, "durationHours", void 0);
__decorate([
    (0, class_validator_1.IsBoolean)(),
    (0, class_validator_1.IsOptional)()
], CreateCourseDto.prototype, "mandatory", void 0);
class UpdateCourseDto {
}
exports.UpdateCourseDto = UpdateCourseDto;
__decorate([
    (0, class_transformer_1.Transform)(trimString),
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.IsNotEmpty)()
], UpdateCourseDto.prototype, "title", void 0);
__decorate([
    (0, class_transformer_1.Transform)(trimString),
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.IsOptional)()
], UpdateCourseDto.prototype, "description", void 0);
__decorate([
    (0, class_transformer_1.Transform)(trimString),
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.IsNotEmpty)()
], UpdateCourseDto.prototype, "category", void 0);
__decorate([
    (0, class_validator_1.IsNumber)({ allowNaN: false, allowInfinity: false }),
    (0, class_validator_1.IsPositive)()
], UpdateCourseDto.prototype, "durationHours", void 0);
__decorate([
    (0, class_validator_1.IsBoolean)()
], UpdateCourseDto.prototype, "mandatory", void 0);
// Filtri combinabili e paginazione di GET /api/corsi.
class QueryCourseDto extends pagination_1.PaginationQueryDto {
}
exports.QueryCourseDto = QueryCourseDto;
__decorate([
    (0, class_transformer_1.Transform)(query_params_1.toOptionalString),
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.IsOptional)()
], QueryCourseDto.prototype, "search", void 0);
__decorate([
    (0, class_transformer_1.Transform)(query_params_1.toOptionalString),
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.IsOptional)()
], QueryCourseDto.prototype, "categoria", void 0);
__decorate([
    (0, class_transformer_1.Transform)(query_params_1.toBoolean),
    (0, class_validator_1.IsBoolean)(),
    (0, class_validator_1.IsOptional)()
], QueryCourseDto.prototype, "active", void 0);
__decorate([
    (0, class_transformer_1.Transform)(query_params_1.toBoolean),
    (0, class_validator_1.IsBoolean)(),
    (0, class_validator_1.IsOptional)()
], QueryCourseDto.prototype, "mandatory", void 0);
