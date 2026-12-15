"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.QueryAcademyStatisticsDto = void 0;
const class_transformer_1 = require("class-transformer");
const class_validator_1 = require("class-validator");
const query_params_1 = require("../../utils/query-params");
// Parametri di GET /api/statistiche/academy.
class QueryAcademyStatisticsDto {
}
exports.QueryAcademyStatisticsDto = QueryAcademyStatisticsDto;
__decorate([
    (0, class_transformer_1.Transform)(query_params_1.toOptionalString),
    (0, class_validator_1.Matches)(/^[1-9]\d{3}-(0[1-9]|1[0-2])$/, { message: 'mese must be a valid month in YYYY-MM format' })
], QueryAcademyStatisticsDto.prototype, "mese", void 0);
__decorate([
    (0, class_transformer_1.Transform)(query_params_1.toOptionalString),
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.IsOptional)()
], QueryAcademyStatisticsDto.prototype, "categoria", void 0);
