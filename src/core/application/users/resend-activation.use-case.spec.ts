import { ResendActivationUseCase } from './resend-activation.use-case';
import { InMemoryUserRepository } from '../../infrastructure/persistence/in-memory-user.repository';
import { InMemoryPasswordResetRepository } from '../../infrastructure/persistence/in-memory-password-reset.repository';
import { User } from '../../domain/entities/user.entity';
import { NotFoundException, BadRequestException } from '@nestjs/common';

describe('ResendActivationUseCase', () => {
  let useCase: ResendActivationUseCase;
  let userRepo: InMemoryUserRepository;
  let resetRepo: InMemoryPasswordResetRepository;

  beforeEach(() => {
    userRepo = new InMemoryUserRepository();
    resetRepo = new InMemoryPasswordResetRepository();
    useCase = new ResendActivationUseCase(userRepo, resetRepo);
  });

  it('debe generar un nuevo token de activación para un usuario inactivo', async () => {
    const user = new User({
      id: 'usr-1',
      email: 'inactive@example.com',
      firstName: 'Inactive',
      lastName: 'User',
      passwordHash: 'hash',
      isActive: false,
    });
    await userRepo.save(user);

    const result = await useCase.execute(user.id);

    expect(result.user.id).toBe(user.id);
    expect(result.rawActivationToken).toBeDefined();
    expect(result.rawActivationToken.length).toBeGreaterThan(10);
    expect(result.expiresAt.getTime()).toBeGreaterThan(Date.now());
  });

  it('debe lanzar NotFoundException si el usuario no existe', async () => {
    await expect(useCase.execute('usr-nonexistent')).rejects.toThrow(
      NotFoundException,
    );
  });

  it('debe lanzar BadRequestException si el usuario ya está activo', async () => {
    const user = new User({
      id: 'usr-active',
      email: 'active@example.com',
      firstName: 'Active',
      lastName: 'User',
      passwordHash: 'hash',
      isActive: true,
    });
    await userRepo.save(user);

    await expect(useCase.execute(user.id)).rejects.toThrow(BadRequestException);
  });
});
