import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { MatriculasService } from './matricula.service.js';
import { Enrollment } from './entities/matricula.entity.js';
import { Student } from '../students/entities/students.entity.js';
import { Course } from '../courses/entities/course.entity.js';

describe('MatriculasService', () => {
  let service: MatriculasService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        MatriculasService,
        {
          provide: getRepositoryToken(Enrollment),
          useValue: {
            createQueryBuilder: vi.fn(),
            findOneBy: vi.fn(),
            findOne: vi.fn(),
            create: vi.fn(),
            save: vi.fn(),
            remove: vi.fn(),
          },
        },
        {
          provide: getRepositoryToken(Student),
          useValue: { findOneBy: vi.fn() },
        },
        {
          provide: getRepositoryToken(Course),
          useValue: { findOneBy: vi.fn() },
        },
      ],
    }).compile();

    service = module.get(MatriculasService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
