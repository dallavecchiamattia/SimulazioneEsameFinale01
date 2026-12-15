import { Transform } from "class-transformer";
import { IsBoolean, IsNotEmpty, IsNumber, IsOptional, IsPositive, IsString } from "class-validator";
import { PaginationQueryDto } from "../../utils/pagination";
import { toBoolean, toOptionalString } from "../../utils/query-params";

const trimString = ({ value }: { value: unknown }) =>
  typeof value === 'string' ? value.trim() : value;

export class CreateCourseDto {
  @Transform(trimString)
  @IsString()
  @IsNotEmpty()
  title: string;

  @Transform(trimString)
  @IsString()
  @IsOptional()
  description?: string;

  @Transform(trimString)
  @IsString()
  @IsNotEmpty()
  category: string;

  @IsNumber({ allowNaN: false, allowInfinity: false })
  @IsPositive()
  durationHours: number;

  @IsBoolean()
  @IsOptional()
  mandatory?: boolean;
}

export class UpdateCourseDto {
  @Transform(trimString)
  @IsString()
  @IsNotEmpty()
  title: string;

  @Transform(trimString)
  @IsString()
  @IsOptional()
  description?: string;

  @Transform(trimString)
  @IsString()
  @IsNotEmpty()
  category: string;

  @IsNumber({ allowNaN: false, allowInfinity: false })
  @IsPositive()
  durationHours: number;

  @IsBoolean()
  mandatory: boolean;
}

// Filtri combinabili e paginazione di GET /api/corsi.
export class QueryCourseDto extends PaginationQueryDto {
  @Transform(toOptionalString)
  @IsString()
  @IsOptional()
  search?: string;

  @Transform(toOptionalString)
  @IsString()
  @IsOptional()
  categoria?: string;

  @Transform(toBoolean)
  @IsBoolean()
  @IsOptional()
  active?: boolean;

  @Transform(toBoolean)
  @IsBoolean()
  @IsOptional()
  mandatory?: boolean;
}
