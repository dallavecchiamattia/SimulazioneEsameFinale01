"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.PaginationQueryDto = exports.MAX_LIMIT = exports.DEFAULT_LIMIT = exports.DEFAULT_PAGE = void 0;
exports.pageOffset = pageOffset;
exports.paginated = paginated;
const class_transformer_1 = require("class-transformer");
const class_validator_1 = require("class-validator");
const query_params_1 = require("./query-params");
exports.DEFAULT_PAGE = 1;
exports.DEFAULT_LIMIT = 10;
exports.MAX_LIMIT = 100;
// Evita OFFSET fuori dal range di PostgreSQL con numeri di pagina enormi.
const MAX_PAGE = 1000000;
// Parametri comuni di paginazione: i DTO di query delle liste estendono questa classe.
class PaginationQueryDto {
    constructor() {
        this.page = exports.DEFAULT_PAGE;
        this.limit = exports.DEFAULT_LIMIT;
    }
}
exports.PaginationQueryDto = PaginationQueryDto;
__decorate([
    (0, class_transformer_1.Transform)(query_params_1.toInteger),
    (0, class_validator_1.IsInt)(),
    (0, class_validator_1.Min)(1),
    (0, class_validator_1.Max)(MAX_PAGE)
], PaginationQueryDto.prototype, "page", void 0);
__decorate([
    (0, class_transformer_1.Transform)(query_params_1.toInteger),
    (0, class_validator_1.IsInt)(),
    (0, class_validator_1.Min)(1),
    (0, class_validator_1.Max)(exports.MAX_LIMIT)
], PaginationQueryDto.prototype, "limit", void 0);
function pageOffset(page, limit) {
    return (page - 1) * limit;
}
function paginated(data, page, limit, totalItems) {
    return {
        data,
        pagination: {
            page,
            limit,
            totalItems,
            totalPages: Math.ceil(totalItems / limit)
        }
    };
}
