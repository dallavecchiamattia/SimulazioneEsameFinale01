import { Transform } from "class-transformer";
import { IsInt, Max, Min } from "class-validator";
import { toInteger } from "./query-params";

export const DEFAULT_PAGE = 1;
export const DEFAULT_LIMIT = 10;
export const MAX_LIMIT = 100;
// Evita OFFSET fuori dal range di PostgreSQL con numeri di pagina enormi.
const MAX_PAGE = 1_000_000;

// Parametri comuni di paginazione: i DTO di query delle liste estendono questa classe.
export class PaginationQueryDto {
  @Transform(toInteger)
  @IsInt()
  @Min(1)
  @Max(MAX_PAGE)
  page: number = DEFAULT_PAGE;

  @Transform(toInteger)
  @IsInt()
  @Min(1)
  @Max(MAX_LIMIT)
  limit: number = DEFAULT_LIMIT;
}

export interface Pagination {
  page: number;
  limit: number;
  totalItems: number;
  totalPages: number;
}

export interface Paginated<T> {
  data: T[];
  pagination: Pagination;
}

export function pageOffset(page: number, limit: number): number {
  return (page - 1) * limit;
}

export function paginated<T>(data: T[], page: number, limit: number, totalItems: number): Paginated<T> {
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
