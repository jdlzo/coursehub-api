import { Test } from '@nestjs/testing';
import { CoursesController } from './courses.controller.js';
import { CoursesService } from './courses.service.js';
import { UpdateCourseUseCase } from './use-cases/update-course.use-case.js';
import { UserRole } from '../users/user-role.enum.js';

describe('CoursesController', () => {
  let controller: CoursesController;

  const coursesService = {
    findAll: vi.fn(),
    findOne: vi.fn(),
    create: vi.fn(),
    remove: vi.fn(),
  };
  const updateCourse = { execute: vi.fn() };

  beforeEach(async () => {
    const module = await Test.createTestingModule({
      controllers: [CoursesController],
      providers: [
        { provide: CoursesService, useValue: coursesService },
        { provide: UpdateCourseUseCase, useValue: updateCourse },
      ],
    }).compile();

    controller = module.get(CoursesController);
    vi.clearAllMocks();
  });

  it('delegates update with the id, body and authenticated user', async () => {
    const actor = { id: 4, email: 't@example.com', role: UserRole.TEACHER };
    const dto = { title: 'NestJS avanzado', level: 'beginner' };
    updateCourse.execute.mockResolvedValue({ id: 7, ...dto });

    await expect(controller.update(7, dto, { user: actor })).resolves.toEqual({
      id: 7,
      ...dto,
    });
    expect(updateCourse.execute).toHaveBeenCalledWith(7, dto, actor);
  });

  it('creates a course for the authenticated user', async () => {
    const actor = { id: 4, email: 't@example.com', role: UserRole.TEACHER };
    const dto = { title: 'NestJS', level: 'beginner' };
    coursesService.create.mockResolvedValue({ id: 1, ...dto });

    await expect(controller.create(dto, { user: actor })).resolves.toEqual({
      id: 1,
      ...dto,
    });
    expect(coursesService.create).toHaveBeenCalledWith(dto, actor);
  });
});
