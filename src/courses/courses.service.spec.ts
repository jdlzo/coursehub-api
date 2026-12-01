import { Test } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { NotFoundException } from '@nestjs/common';
import { CoursesService } from './courses.service.js';
import { Course } from './entities/course.entity.js';
import { UserRole } from '../users/user-role.enum.js';

describe('CoursesService', () => {
  let service: CoursesService;

  const repository = {
    findAndCount: vi.fn(),
    findOneBy: vi.fn(),
    create: vi.fn(),
    save: vi.fn(),
    remove: vi.fn(),
  };

  beforeEach(async () => {
    const module = await Test.createTestingModule({
      providers: [
        CoursesService,
        { provide: getRepositoryToken(Course), useValue: repository },
      ],
    }).compile();

    service = module.get(CoursesService);
    vi.clearAllMocks();
  });

  it('assigns the authenticated user as course owner', async () => {
    repository.create.mockImplementation((value) => value);
    repository.save.mockImplementation(async (value) => ({ ...value, id: 1 }));

    const result = await service.create(
      { title: 'NestJS', level: 'beginner' },
      { id: 5, email: 'teacher@example.com', role: UserRole.TEACHER },
    );

    expect(result.createdByUserId).toBe(5);
  });

  it('throws 404 when a course does not exist', async () => {
    repository.findOneBy.mockResolvedValue(null);

    await expect(service.findOne(99)).rejects.toThrow(NotFoundException);
  });
});
