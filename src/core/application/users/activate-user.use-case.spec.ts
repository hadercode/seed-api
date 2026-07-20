import { ActivateUserUseCase } from './activate-user.use-case';
import { InMemoryUserRepository } from '../../infrastructure/persistence/in-memory-user.repository';
import { InMemoryPasswordResetRepository } from '../../infrastructure/persistence/in-memory-password-reset.repository';
import { User } from '../../domain/entities/user.entity';
import { PasswordReset } from '../../domain/entities/password-reset.entity';
import { BadRequestException } from '@nestjs/common';
import * as crypto from 'crypto';

describe('ActivateUserUseCase', () => {
  let useCase: ActivateUserUseCase;
  let userRepo: InMemoryUserRepository;
  let resetRepo: InMemoryPasswordResetRepository;

  beforeEach(() => {
    userRepo = new InMemoryUserRepository();
    resetRepo = new InMemoryPasswordResetRepository();
    useCase = new ActivateUserUseCase(userRepo, resetRepo);
  });

  it('debe activar la cuenta exitosamente con un token válido', async () => {
    const user = new User({
      id: 'usr-1',
      email: 'test@example.com',
      firstName: 'Test',
      lastName: 'User',
      passwordHash: 'old-hash',
      isActive: false,
    });
    await userRepo.save(user);

    const rawToken = 'valid-activation-token-123';
    const tokenHash = crypto
      .createHash('sha256')
      .update(rawToken)
      .digest('hex');

    const resetToken = new PasswordReset({
      id: 'rst-1',
      userId: user.id,
      tokenHash,
      expiresAt: new Date(Date.now() + 1000 * 60 * 60 * 48), // 48 hrs ahead
    });
    await resetRepo.save(resetToken);

    const result = await useCase.execute({
      token: rawToken,
      newPassword: 'NewPassword123!',
    });

    expect(result.message).toBe('Cuenta activada exitosamente.');

    const updatedUser = await userRepo.findById(user.id);
    expect(updatedUser?.isActive).toBe(true);
    expect(updatedUser?.passwordHash).not.toBe('old-hash');

    const updatedToken = await resetRepo.findByTokenHash(tokenHash);
    expect(updatedToken?.isUsed).toBe(true);
  });

  it('debe lanzar BadRequestException si el token no existe', async () => {
    await expect(
      useCase.execute({
        token: 'invalid-token',
        newPassword: 'NewPassword123!',
      }),
    ).rejects.toThrow(BadRequestException);
  });

  it('debe lanzar BadRequestException si el token ya fue usado', async () => {
    const user = new User({
      id: 'usr-2',
      email: 'used@example.com',
      firstName: 'Used',
      lastName: 'User',
      passwordHash: 'old-hash',
      isActive: false,
    });
    await userRepo.save(user);

    const rawToken = 'used-token-123';
    const tokenHash = crypto
      .createHash('sha256')
      .update(rawToken)
      .digest('hex');

    const resetToken = new PasswordReset({
      id: 'rst-2',
      userId: user.id,
      tokenHash,
      expiresAt: new Date(Date.now() + 1000 * 60 * 60 * 48),
      usedAt: new Date(),
    });
    await resetRepo.save(resetToken);

    await expect(
      useCase.execute({
        token: rawToken,
        newPassword: 'NewPassword123!',
      }),
    ).rejects.toThrow(
      'El enlace de activación es inválido o ha caducado. Solicite un nuevo enlace de activación.',
    );
  });
});
