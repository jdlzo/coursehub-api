import { Type } from 'class-transformer';
import {
  IsBooleanString,
  IsInt,
  IsNotEmpty,
  IsOptional,
  IsString,
  Max,
  Min,
} from 'class-validator';

export class CreateMatriculaDto {
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @IsNotEmpty()
  studentID: number;

  @Type(() => Number)
  @IsInt()
  @Min(1)
  @IsNotEmpty()
  courseID: number;
}

export class EnrollmentsQueryDto {
  @IsOptional() @IsString() search?: string;
  @IsOptional() @Type(() => Number) @IsInt() @Min(1) studentId?: number;
  @IsOptional() @Type(() => Number) @IsInt() @Min(1) courseId?: number;
  @IsOptional() @IsBooleanString() activeOnly?: string;
  @IsOptional() @Type(() => Number) @IsInt() @Min(1) page = 1;
  @IsOptional() @Type(() => Number) @IsInt() @Min(1) @Max(50) limit = 10;
}
