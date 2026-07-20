import { ResetPasswordUseCase } from './reset-password.use-case';
import { InMemoryUserRepository } from '../../infrastructure/persistence/in-memory-user.repository';
import { User } from '../../domain/entities/user.entity';
import { PasswordReset } from '../../domain/entities/password-reset.entity';
import { IPasswordResetRepository } from '../../domain/repositories/password-reset.repository.contract';
import { DomainException } from '../../domain/exceptions/domain.exception';
import { createHash } from 'crypto';
import * as bcrypt from 'bcrypt';

describe('ResetPasswordUseCase', () => {
  let useCase: ResetPasswordUseCase;
  let userRepository: InMemoryUserRepository;
  let passwordResetRepository: jest.Mocked<IPasswordResetRepository>;

  beforeEach(() => {
    userRepository = new InMemoryUserRepository();
    passwordResetRepository = {
      save: jest.fn(),
      findByTokenHash: jest.fn(),
      update: jest.fn().mockResolvedValue(undefined),
      invalidatePreviousForUser: jest.fn().mockResolvedValue(undefined),
    };
    useCase = new ResetPasswordUseCase(userRepository, passwordResetRepository);
  });

  it('debe restablecer la contraseña exitosamente con token válido', async () => {
    const rawToken = 'valid-token-123';
    const tokenHash = createHash('sha256').update(rawToken).digest('hex');

    const user = new User({
      id: 'u1',
      email: 'test@example.com',
      passwordHash: 'oldHash',
      firstName: 'Juan',
      lastName: 'Perez',
      isActive: true,
    });
    await userRepository.save(user);

    const resetRecord = new PasswordReset({
      id: 'r1',
      userId: 'u1',
      tokenHash,
      expiresAt: new Date(Date.now() + 3600000), // Válido por 1 hora
    });

    passwordResetRepository.findByTokenHash.mockResolvedValue(resetRecord);

    await useCase.execute({
      tokenRaw: rawToken,
      newPasswordRaw: 'NewSecret123!',
    });

    const updatedUser = await userRepository.findById('u1');
    expect(updatedUser).toBeDefined();
    const isMatch = await bcrypt.compare(
      'NewSecret123!',
      updatedUser!.passwordHash,
    );
    expect(isMatch).toBe(true);
    expect(resetRecord.isUsed).toBe(true);
    expect(passwordResetRepository.update).toHaveBeenCalledWith(resetRecord);
  });

  it('debe lanzar DomainException si el token no existe, ya fue usado o expiró', async () => {
    passwordResetRepository.findByTokenHash.mockResolvedValue(null);

    await expect(
      useCase.execute({
        tokenRaw: 'invalid-token',
        newPasswordRaw: 'NewSecret123!',
      }),
    ).rejects.toThrow(DomainException);
  });

  it('debe lanzar DomainException si el usuario asociado está inactivo o borrado', async () => {
    const rawToken = 'valid-token-inactive';
    const tokenHash = createHash('sha256').update(rawToken).digest('hex');

    const inactiveUser = new User({
      id: 'u2',
      email: 'inactive@example.com',
      passwordHash: 'oldHash',
      firstName: 'Maria',
      lastName: 'Gomez',
      isActive: false,
    });
    await userRepository.save(inactiveUser);

    const resetRecord = new PasswordReset({
      id: 'r2',
      userId: 'u2',
      tokenHash,
      expiresAt: new Date(Date.now() + 3600000),
    });

    passwordResetRepository.findByTokenHash.mockResolvedValue(resetRecord);

    await expect(
      useCase.execute({
        tokenRaw: rawToken,
        newPasswordRaw: 'NewSecret123!',
      }),
    ).rejects.toThrow(DomainException);
  });
});
