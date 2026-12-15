"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.QueryUserDto = void 0;
const class_transformer_1 = require("class-transformer");
const class_validator_1 = require("class-validator");
const pagination_1 = require("../../utils/pagination");
const query_params_1 = require("../../utils/query-params");
// Ricerca e paginazione di GET /api/users (solo admin).
class QueryUserDto extends pagination_1.PaginationQueryDto {
}
exports.QueryUserDto = QueryUserDto;
__decorate([
    (0, class_transformer_1.Transform)(query_params_1.toOptionalString),
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.IsOptional)()
], QueryUserDto.prototype, "search", void 0);
