import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { UsersService } from './users.service.js';
import { User } from './entities/user.entitie.js';

describe('UsersService', () => {
  let service: UsersService;

  const repository = {
    findOneBy: vi.fn(),
    createQueryBuilder: vi.fn(),
    create: vi.fn(),
    save: vi.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        UsersService,
        { provide: getRepositoryToken(User), useValue: repository },
      ],
    }).compile();

    service = module.get<UsersService>(UsersService);
    vi.clearAllMocks();
  });

  it('finds a user by id for token validation', async () => {
    repository.findOneBy.mockResolvedValue({ id: 3, email: 'u@example.com' });

    await expect(service.findById(3)).resolves.toEqual({
      id: 3,
      email: 'u@example.com',
    });
    expect(repository.findOneBy).toHaveBeenCalledWith({ id: 3 });
  });
});
