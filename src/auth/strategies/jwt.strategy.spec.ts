import { UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { UsersService } from '../../users/users.service.js';
import { UserRole } from '../../users/user-role.enum.js';
import { JwtStrategy } from './jwt.strategy.js';

describe('JwtStrategy', () => {
  const config = {
    getOrThrow: vi.fn().mockReturnValue('x'.repeat(32)),
  } as unknown as ConfigService;

  const users = { findById: vi.fn() };

  let strategy: JwtStrategy;

  beforeEach(() => {
    strategy = new JwtStrategy(config, users as unknown as UsersService);
    vi.clearAllMocks();
  });

  it('returns the role stored in the database, not a hardcoded one', async () => {
    users.findById.mockResolvedValue({
      id: 7,
      email: 'teacher@example.com',
      role: UserRole.TEACHER,
    });

    await expect(
      strategy.validate({ sub: 7, email: 'teacher@example.com' }),
    ).resolves.toEqual({
      id: 7,
      email: 'teacher@example.com',
      role: UserRole.TEACHER,
    });
  });

  it('rejects tokens for users that no longer exist', async () => {
    users.findById.mockResolvedValue(null);

    await expect(
      strategy.validate({ sub: 404, email: 'gone@example.com' }),
    ).rejects.toThrow(UnauthorizedException);
  });
});
