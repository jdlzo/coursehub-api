import { PartialType } from '@nestjs/swagger';
import { IsBoolean, IsEmail, IsInt, IsNotEmpty, IsString, Min } from 'class-validator';

export class StudentsDto {
  @IsNotEmpty()
  @IsString()
  name: string;

  @IsNotEmpty()
  @IsEmail()
  email: string;

  @IsNotEmpty()
  @IsInt()
  @Min(1)
  age: number;

  @IsNotEmpty()
  @IsString()
  career: string;

  @IsNotEmpty()
  @IsInt()
  @Min(1)
  semester: number;

  @IsNotEmpty()
  @IsBoolean()
  isActive: boolean;
}

export class UpdateStudentDto extends PartialType(StudentsDto) {}
