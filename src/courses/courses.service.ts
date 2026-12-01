import {
  Injectable,
  PipeTransform,
  ArgumentMetadata,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { DeepPartial, Repository } from 'typeorm';
import { CreateCourseDto } from './dto/create-course.dto.js';
import { CoursesQueryDto } from './dto/courses-query.dto.js';
import { Course } from './entities/course.entity.js';
import { AuthenticatedUser } from '../auth/types/jwt-payload.type.js';

// Normaliza el título a minúsculas antes de validar/guardar.
@Injectable()
export class CourseValidationPipe implements PipeTransform {
  transform(value: any, _metadata: ArgumentMetadata) {
    if (value?.title) {
      value.title = value.title.toLowerCase();
    }
    return value;
  }
}

@Injectable()
export class CoursesService {
  constructor(
    @InjectRepository(Course)
    private readonly coursesRepository: Repository<Course>,
  ) {}

  async findAll(query: CoursesQueryDto) {
    const { level, page, limit, sortBy, order } = query;
    const [items, total] = await this.coursesRepository.findAndCount({
      where: level ? { level } : {},
      order: { [sortBy]: order },
      skip: (page - 1) * limit,
      take: limit,
    });

    return {
      items,
      meta: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  async findOne(id: number): Promise<Course> {
    const course = await this.coursesRepository.findOneBy({ id: Number(id) });
    if (!course) throw new NotFoundException(`Course ${id} not found`);
    return course;
  }

  async create(
    dto: CreateCourseDto,
    actor: AuthenticatedUser,
  ): Promise<Course> {
    const course = this.coursesRepository.create({
      ...dto,
      createdByUserId: actor.id,
    } as DeepPartial<Course>);
    return this.coursesRepository.save(course);
  }

  async remove(id: number) {
    const course = await this.findOne(id);
    await this.coursesRepository.remove(course);
    return course;
  }
}
