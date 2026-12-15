import { Transform } from "class-transformer";
import { IsOptional, IsString } from "class-validator";
import { PaginationQueryDto } from "../../utils/pagination";
import { toOptionalString } from "../../utils/query-params";

// Ricerca e paginazione di GET /api/users (solo admin).
export class QueryUserDto extends PaginationQueryDto {
  @Transform(toOptionalString)
  @IsString()
  @IsOptional()
  search?: string;
}
