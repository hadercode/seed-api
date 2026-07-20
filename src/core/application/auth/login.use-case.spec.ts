import { LoginUseCase } from './login.use-case';
import { InMemoryUserRepository } from '../../infrastructure/persistence/in-memory-user.repository';
import { User } from '../../domain/entities/user.entity';
import { UnauthorizedDomainException } from '../../domain/exceptions/domain.exception';
import * as bcrypt from 'bcrypt';

describe('LoginUseCase', () => {
  let useCase: LoginUseCase;
  let userRepository: InMemoryUserRepository;

  beforeEach(() => {
    userRepository = new InMemoryUserRepository();
    useCase = new LoginUseCase(userRepository);
  });

  it('debe autenticar exitosamente con credenciales válidas', async () => {
    const passwordHash = await bcrypt.hash('Password123!', 10);
    const user = new User({
      id: 'u1',
      email: 'test@example.com',
      passwordHash,
      firstName: 'Juan',
      lastName: 'Perez',
      isActive: true,
      isSuperAdmin: false,
    });
    await userRepository.save(user);

    const result = await useCase.execute({
      email: 'test@example.com',
      passwordRaw: 'Password123!',
    });

    expect(result.userId).toBe('u1');
    expect(result.email).toBe('test@example.com');
    expect(result.firstName).toBe('Juan');
  });

  it('debe lanzar UnauthorizedDomainException si la contraseña es incorrecta', async () => {
    const passwordHash = await bcrypt.hash('Password123!', 10);
    const user = new User({
      id: 'u1',
      email: 'test@example.com',
      passwordHash,
      firstName: 'Juan',
      lastName: 'Perez',
    });
    await userRepository.save(user);

    await expect(
      useCase.execute({
        email: 'test@example.com',
        passwordRaw: 'WrongPassword!',
      }),
    ).rejects.toThrow(UnauthorizedDomainException);
  });

  it('debe lanzar UnauthorizedDomainException si la cuenta está inactiva', async () => {
    const passwordHash = await bcrypt.hash('Password123!', 10);
    const user = new User({
      id: 'u1',
      email: 'inactive@example.com',
      passwordHash,
      firstName: 'Juan',
      lastName: 'Perez',
      isActive: false,
    });
    await userRepository.save(user);

    await expect(
      useCase.execute({
        email: 'inactive@example.com',
        passwordRaw: 'Password123!',
      }),
    ).rejects.toThrow(UnauthorizedDomainException);
  });
});
