import { GetGroupedPermissionsUseCase } from './get-grouped-permissions.use-case';
import { IRbacRepository } from '../../domain/repositories/rbac.repository.contract';

describe('GetGroupedPermissionsUseCase', () => {
  let useCase: GetGroupedPermissionsUseCase;
  let rbacRepository: jest.Mocked<IRbacRepository>;

  beforeEach(() => {
    rbacRepository = {
      getAllPermissions: jest.fn(),
      getPermissionsByModules: jest.fn(),
      applyUserOverrides: jest.fn(),
      getUserPermissionCodes: jest.fn(),
      userHasPermissions: jest.fn(),
      findRoleById: jest.fn(),
      findRolesByIds: jest.fn(),
      findAllRoles: jest.fn(),
      syncRolePermissions: jest.fn(),
    };
    useCase = new GetGroupedPermissionsUseCase(rbacRepository);
  });

  it('debe agrupar correctamente los permisos por módulo', async () => {
    rbacRepository.getAllPermissions.mockResolvedValue([
      { id: 'p1', code: 'users:read', description: 'Leer Usuarios', module: 'USERS' },
      {
        id: 'p2',
        code: 'users:write',
        description: 'Crear Usuarios',
        module: 'USERS',
      },
      { id: 'p3', code: 'roles:read', description: 'Leer Roles', module: 'ROLES' },
    ]);

    const result = await useCase.execute();

    expect(result).toBeDefined();
    expect(result['USERS']).toHaveLength(2);
    expect(result['ROLES']).toHaveLength(1);
    expect(result['USERS'][0].code).toBe('users:read');
    expect(result['ROLES'][0].code).toBe('roles:read');
  });

  it('debe retornar un objeto vacío si no existen permisos', async () => {
    rbacRepository.getAllPermissions.mockResolvedValue([]);

    const result = await useCase.execute();

    expect(result).toEqual({});
  });
});
