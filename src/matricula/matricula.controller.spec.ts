import { Test, TestingModule } from '@nestjs/testing';
import { MatriculasController } from './matricula.controller.js';
import { MatriculasService } from './matricula.service.js';

describe('MatriculasController', () => {
  let controller: MatriculasController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [MatriculasController],
      providers: [
        {
          provide: MatriculasService,
          useValue: {
            findAll: vi.fn(),
            findOne: vi.fn(),
            create: vi.fn(),
            update: vi.fn(),
            remove: vi.fn(),
          },
        },
      ],
    }).compile();

    controller = module.get<MatriculasController>(MatriculasController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});
