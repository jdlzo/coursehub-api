import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import {
  CreateMatriculaDto,
  EnrollmentsQueryDto,
} from './dto/create-matricula.dto.js';
import { Enrollment } from './entities/matricula.entity.js';
import { Student } from '../students/entities/students.entity.js';
import { Course } from '../courses/entities/course.entity.js';

@Injectable()
export class MatriculasService {
  constructor(
    @InjectRepository(Enrollment)
    private readonly matriculasRepository: Repository<Enrollment>,

    @InjectRepository(Student)
    private readonly studentsRepository: Repository<Student>,

    @InjectRepository(Course)
    private readonly coursesRepository: Repository<Course>,
  ) {}

  async findAll(query: EnrollmentsQueryDto): Promise<{
    items: Enrollment[];
    meta: { total: number; page: number; limit: number };
  }> {
    const qb = this.matriculasRepository
      .createQueryBuilder('enrollment')
      .leftJoinAndSelect('enrollment.student', 'student')
      .leftJoinAndSelect('enrollment.course', 'course');

    if (query.search) {
      qb.andWhere(
        '(student.name ILIKE :search OR course.title ILIKE :search)',
        { search: `%${query.search.trim()}%` },
      );
    }

    if (query.studentId) {
      qb.andWhere('student.id = :studentId', {
        studentId: query.studentId,
      });
    }

    if (query.courseId) {
      qb.andWhere('course.id = :courseId', { courseId: query.courseId });
    }

    if (query.activeOnly === 'true') {
      qb.andWhere('student.isActive = :active', { active: true });
    }

    qb.orderBy('enrollment.id', 'ASC')
      .skip((query.page - 1) * query.limit)
      .take(query.limit);

    const [items, total] = await qb.getManyAndCount();

    return {
      items,
      meta: {
        total,
        page: query.page,
        limit: query.limit,
      },
    };
  }

  async findOne(id: number): Promise<Enrollment> {
    const matricula = await this.matriculasRepository.findOneBy({ id: Number(id) });
    if (!matricula) throw new NotFoundException(`Matricula ${id} not found`);
    return matricula;
  }

  async create(dto: CreateMatriculaDto): Promise<Enrollment> {
    const { student, course } = await this.resolveStudentAndCourse(dto);

    const duplicate = await this.matriculasRepository.findOne({
      where: { student: { id: student.id }, course: { id: course.id } },
    });
    if (duplicate) {
      throw new ConflictException(
        'Student is already enrolled in this course',
      );
    }

    return this.matriculasRepository.save(
      this.matriculasRepository.create({ student, course }),
    );
  }

  async update(id: number, dto: CreateMatriculaDto): Promise<Enrollment> {
    const matricula = await this.findOne(id);
    const { student, course } = await this.resolveStudentAndCourse(dto);

    const duplicate = await this.matriculasRepository.findOne({
      where: { student: { id: student.id }, course: { id: course.id } },
    });
    if (duplicate && duplicate.id !== id) {
      throw new ConflictException(
        'Student is already enrolled in this course',
      );
    }

    Object.assign(matricula, { student, course });
    return this.matriculasRepository.save(matricula);
  }

  async remove(id: number): Promise<Enrollment> {
    const matricula = await this.findOne(id);
    await this.matriculasRepository.remove(matricula);
    return matricula;
  }

  private async resolveStudentAndCourse(dto: CreateMatriculaDto) {
    const student = await this.studentsRepository.findOneBy({
      id: Number(dto.studentID),
    });
    if (!student) {
      throw new NotFoundException(`Student ${dto.studentID} not found`);
    }
    if (!student.isActive) {
      throw new BadRequestException('Inactive students cannot enroll');
    }

    const course = await this.coursesRepository.findOneBy({
      id: Number(dto.courseID),
    });
    if (!course) {
      throw new NotFoundException(`Course ${dto.courseID} not found`);
    }

    return { student, course };
  }
}
