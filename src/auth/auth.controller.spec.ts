import { Test, TestingModule } from '@nestjs/testing';
import { ThrottlerGuard } from '@nestjs/throttler';
import { AuthController } from './auth.controller.js';
import { AuthService } from './auth.service.js';

describe('AuthController', () => {
  let controller: AuthController;

  const authService = {
    register: vi.fn(),
    login: vi.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [AuthController],
      providers: [{ provide: AuthService, useValue: authService }],
    })
      .overrideGuard(ThrottlerGuard)
      .useValue({ canActivate: () => true })
      .compile();

    controller = module.get<AuthController>(AuthController);
    vi.clearAllMocks();
  });

  it('delegates registration to the service', async () => {
    authService.register.mockResolvedValue({ id: 1 });

    await expect(
      controller.register({
        email: 'user@example.com',
        password: 'Password123!',
      }),
    ).resolves.toEqual({ id: 1 });

    expect(authService.register).toHaveBeenCalledWith({
      email: 'user@example.com',
      password: 'Password123!',
    });
  });
});
