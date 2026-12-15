import { Transform } from "class-transformer";
import { IsBoolean, IsNotEmpty, IsNumber, IsOptional, IsPositive, IsString } from "class-validator";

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
