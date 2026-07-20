import { RequestPasswordResetUseCase } from './request-password-reset.use-case';
import { InMemoryUserRepository } from '../../infrastructure/persistence/in-memory-user.repository';
import { User } from '../../domain/entities/user.entity';
import { IPasswordResetRepository } from '../../domain/repositories/password-reset.repository.contract';

describe('RequestPasswordResetUseCase', () => {
  let useCase: RequestPasswordResetUseCase;
  let userRepository: InMemoryUserRepository;
  let passwordResetRepository: jest.Mocked<IPasswordResetRepository>;

  beforeEach(() => {
    userRepository = new InMemoryUserRepository();
    passwordResetRepository = {
      save: jest.fn().mockResolvedValue(undefined),
      findByTokenHash: jest.fn(),
      update: jest.fn(),
      invalidatePreviousForUser: jest.fn().mockResolvedValue(undefined),
    };
    useCase = new RequestPasswordResetUseCase(
      userRepository,
      passwordResetRepository,
    );
  });

  it('debe generar un token de recuperación y guardarlo cuando el usuario existe y está activo', async () => {
    const user = new User({
      id: 'u1',
      email: 'test@example.com',
      passwordHash: 'hash',
      firstName: 'Juan',
      lastName: 'Perez',
      isActive: true,
    });
    await userRepository.save(user);

    const result = await useCase.execute({ email: 'test@example.com' });

    expect(result.token).toBeDefined();
    expect(typeof result.token).toBe('string');
    expect(result.message).toBeDefined();
    expect(passwordResetRepository.save).toHaveBeenCalledTimes(1);
  });

  it('debe retornar mensaje genérico y token null sin guardar nada si el usuario no existe', async () => {
    const result = await useCase.execute({ email: 'nonexistent@example.com' });

    expect(result.token).toBeNull();
    expect(result.message).toBeDefined();
    expect(passwordResetRepository.save).not.toHaveBeenCalled();
  });

  it('debe retornar mensaje genérico y token null sin guardar nada si el usuario está inactivo o borrado', async () => {
    const inactiveUser = new User({
      id: 'u2',
      email: 'inactive@example.com',
      passwordHash: 'hash',
      firstName: 'Maria',
      lastName: 'Gomez',
      isActive: false,
    });
    await userRepository.save(inactiveUser);

    const result = await useCase.execute({ email: 'inactive@example.com' });

    expect(result.token).toBeNull();
    expect(passwordResetRepository.save).not.toHaveBeenCalled();
  });
});
