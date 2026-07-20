import { UpdateUserUseCase } from './update-user.use-case';
import { InMemoryUserRepository } from '../../infrastructure/persistence/in-memory-user.repository';
import { InMemoryRbacRepository } from '../../infrastructure/persistence/in-memory-rbac.repository';
import { User } from '../../domain/entities/user.entity';
import { Role } from '../../domain/entities/role.entity';
import { NotFoundException, BadRequestException } from '@nestjs/common';

describe('UpdateUserUseCase', () => {
  let useCase: UpdateUserUseCase;
  let userRepo: InMemoryUserRepository;
  let rbacRepo: InMemoryRbacRepository;

  beforeEach(() => {
    userRepo = new InMemoryUserRepository();
    rbacRepo = new InMemoryRbacRepository();
    useCase = new UpdateUserUseCase(userRepo, rbacRepo);
  });

  it('debe actualizar los datos de un usuario exitosamente', async () => {
    const user = new User({
      id: 'usr-1',
      email: 'original@example.com',
      firstName: 'Original',
      lastName: 'Name',
      passwordHash: 'hash',
      isActive: true,
    });
    await userRepo.save(user);

    const role = new Role({
      id: 'role-1',
      code: 'ADMIN',
      name: 'Administrador',
    });
    rbacRepo.addRole(role);

    const updated = await useCase.execute({
      id: user.id,
      firstName: 'UpdatedFirstName',
      lastName: 'UpdatedLastName',
      roleIds: [role.id],
      isActive: false,
    });

    expect(updated.firstName).toBe('UpdatedFirstName');
    expect(updated.lastName).toBe('UpdatedLastName');
    expect(updated.isActive).toBe(false);
    expect(updated.roles).toHaveLength(1);
    expect(updated.roles[0].code).toBe('ADMIN');
  });

  it('debe lanzar NotFoundException si el usuario no existe', async () => {
    await expect(
      useCase.execute({
        id: 'nonexistent',
        firstName: 'New',
      }),
    ).rejects.toThrow(NotFoundException);
  });

  it('debe lanzar BadRequestException si se especifica un rol inexistente', async () => {
    const user = new User({
      id: 'usr-2',
      email: 'user2@example.com',
      firstName: 'User',
      lastName: 'Two',
      passwordHash: 'hash',
      isActive: true,
    });
    await userRepo.save(user);

    await expect(
      useCase.execute({
        id: user.id,
        roleIds: ['role-404'],
      }),
    ).rejects.toThrow(BadRequestException);
  });
});
