import { CreateUserUseCase } from './create-user.use-case';
import { InMemoryUserRepository } from '../../infrastructure/persistence/in-memory-user.repository';
import { InMemoryRbacRepository } from '../../infrastructure/persistence/in-memory-rbac.repository';
import { InMemoryPasswordResetRepository } from '../../infrastructure/persistence/in-memory-password-reset.repository';
import { Role } from '../../domain/entities/role.entity';

describe('CreateUserUseCase', () => {
  let useCase: CreateUserUseCase;
  let userRepo: InMemoryUserRepository;
  let rbacRepo: InMemoryRbacRepository;
  let resetRepo: InMemoryPasswordResetRepository;

  beforeEach(() => {
    userRepo = new InMemoryUserRepository();
    rbacRepo = new InMemoryRbacRepository();
    resetRepo = new InMemoryPasswordResetRepository();
    useCase = new CreateUserUseCase(userRepo, rbacRepo, resetRepo);
  });

  it('debe crear un usuario inactivo y retornar el token de activación de 48 hrs', async () => {
    const role = new Role({
      id: '123e4567-e89b-12d3-a456-426614174000',
      code: 'OPERATOR',
      name: 'Operador',
    });
    rbacRepo.addRole(role);

    const result = await useCase.execute({
      email: 'nuevo.usuario@test.com',
      firstName: 'Nuevo',
      lastName: 'Usuario',
      roleIds: [role.id],
    });

    expect(result.user).toBeDefined();
    expect(result.user.email).toBe('nuevo.usuario@test.com');
    expect(result.user.isActive).toBe(false);
    expect(result.rawActivationToken).toBeDefined();
    expect(result.rawActivationToken.length).toBeGreaterThan(10);
    expect(result.expiresAt.getTime()).toBeGreaterThan(Date.now());
  });

  it('debe lanzar error si el email ya existe', async () => {
    await useCase.execute({
      email: 'existente@test.com',
      firstName: 'Usuario',
      lastName: 'Uno',
    });

    await expect(
      useCase.execute({
        email: 'existente@test.com',
        firstName: 'Usuario',
        lastName: 'Dos',
      }),
    ).rejects.toThrow('El correo electrónico ya se encuentra registrado.');
  });
});
