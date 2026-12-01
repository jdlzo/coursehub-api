import { Test, TestingModule } from '@nestjs/testing';
import { JwtService } from '@nestjs/jwt';
import { UnauthorizedException } from '@nestjs/common';
import * as bcrypt from 'bcrypt';
import { AuthService } from './auth.service.js';
import { UsersService } from '../users/users.service.js';

describe('AuthService', () => {
  let service: AuthService;

  const users = {
    findByEmailWithPassword: vi.fn(),
    create: vi.fn(),
  };
  const jwt = { signAsync: vi.fn() };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AuthService,
        { provide: UsersService, useValue: users },
        { provide: JwtService, useValue: jwt },
      ],
    }).compile();

    service = module.get<AuthService>(AuthService);
    vi.clearAllMocks();
  });

  it('rejects invalid credentials', async () => {
    users.findByEmailWithPassword.mockResolvedValue(null);

    await expect(
      service.login({ email: 'nobody@example.com', password: 'Password123!' }),
    ).rejects.toThrow(UnauthorizedException);
  });

  it('registers a user with a hashed password', async () => {
    users.create.mockImplementation(
      async (email: string) => ({ id: 1, email, createdAt: new Date() }),
    );

    const result = await service.register({
      email: 'new@example.com',
      password: 'Password123!',
    });

    expect(result.email).toBe('new@example.com');
    expect(users.create).toHaveBeenCalledTimes(1);

    const [, passwordHash] = users.create.mock.calls[0] as [string, string];
    expect(passwordHash).not.toBe('Password123!');
    expect(await bcrypt.compare('Password123!', passwordHash)).toBe(true);
  });
});
