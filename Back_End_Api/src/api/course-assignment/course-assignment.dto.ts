import { IsOptional, IsUUID, ValidationOptions, registerDecorator } from "class-validator";

function isValidDateOnly(value: unknown): boolean {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return false;
  }
  const [year, month, day] = value.split('-').map(Number);
  const date = new Date(Date.UTC(year, month - 1, day));
  return date.getUTCFullYear() === year
    && date.getUTCMonth() === month - 1
    && date.getUTCDate() === day;
}

function IsDateOnly(validationOptions?: ValidationOptions) {
  return function(object: Object, propertyName: string) {
    registerDecorator({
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

export class CreateCourseAssignmentDto {
  @IsUUID()
  courseId: string;

  @IsUUID()
  employeeId: string;

  @IsDateOnly()
  @IsOptional()
  assignedAt?: string;

  @IsDateOnly()
  dueDate: string;
}

export class UpdateCourseAssignmentDto {
  @IsUUID()
  courseId: string;

  @IsUUID()
  employeeId: string;

  @IsDateOnly()
  assignedAt: string;

  @IsDateOnly()
  dueDate: string;
}

export class CompleteCourseAssignmentDto {
  @IsDateOnly()
  completedAt: string;
}
