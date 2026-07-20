import { OverrideUserPermissionsUseCase } from './override-user-permissions.use-case';
import { InMemoryUserRepository } from '../../infrastructure/persistence/in-memory-user.repository';
import { User } from '../../domain/entities/user.entity';
import { IRbacRepository } from '../../domain/repositories/rbac.repository.contract';
import { NotFoundException } from '@nestjs/common';

describe('OverrideUserPermissionsUseCase', () => {
  let useCase: OverrideUserPermissionsUseCase;
  let userRepository: InMemoryUserRepository;
  let rbacRepository: jest.Mocked<IRbacRepository>;

  beforeEach(() => {
    userRepository = new InMemoryUserRepository();
    rbacRepository = {
      getAllPermissions: jest.fn(),
      getPermissionsByModules: jest.fn(),
      applyUserOverrides: jest.fn().mockResolvedValue(undefined),
      getUserPermissionCodes: jest.fn(),
      userHasPermissions: jest.fn(),
      findRoleById: jest.fn(),
      findRolesByIds: jest.fn(),
      findAllRoles: jest.fn(),
      syncRolePermissions: jest.fn(),
    };
    useCase = new OverrideUserPermissionsUseCase(
      userRepository,
      rbacRepository,
    );
  });

  it('debe aplicar overrides de permisos concedidos, denegados y reseteados a usuarios existentes', async () => {
    const user = new User({
      id: 'u1',
      email: 'test@example.com',
      passwordHash: 'hash',
      firstName: 'Juan',
      lastName: 'Perez',
    });
    await userRepository.save(user);

    rbacRepository.getPermissionsByModules.mockImplementation((modules) => {
      if (modules.includes('USERS')) {
        return Promise.resolve([
          {
            id: 'p1',
            code: 'users:read',
            description: 'Leer Users',
            module: 'USERS',
          },
        ]);
      }
      return Promise.resolve([]);
    });

    await useCase.execute({
      userIds: ['u1'],
      grantPermissions: ['custom:grant'],
      grantModules: ['USERS'],
      denyPermissions: ['custom:deny'],
      resetPermissions: ['custom:reset'],
    });

    expect(rbacRepository.applyUserOverrides).toHaveBeenCalledTimes(1);
    expect(rbacRepository.applyUserOverrides).toHaveBeenCalledWith(
      ['u1'],
      ['custom:grant', 'users:read'],
      ['custom:deny'],
      ['custom:reset'],
    );
  });

  it('no debe realizar ninguna acción si el arreglo de userIds está vacío', async () => {
    await useCase.execute({ userIds: [] });

    expect(rbacRepository.applyUserOverrides).not.toHaveBeenCalled();
  });

  it('debe lanzar NotFoundException si uno o más usuarios no existen', async () => {
    await expect(
      useCase.execute({
        userIds: ['nonexistent-id'],
        grantPermissions: ['users:read'],
      }),
    ).rejects.toThrow(NotFoundException);
  });
});
