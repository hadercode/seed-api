import { CheckPermissionUseCase } from './check-permission.use-case';
import { InMemoryRbacRepository } from '../../infrastructure/persistence/in-memory-rbac.repository';

describe('CheckPermissionUseCase', () => {
  let useCase: CheckPermissionUseCase;
  let rbacRepository: InMemoryRbacRepository;

  beforeEach(() => {
    rbacRepository = new InMemoryRbacRepository();
    useCase = new CheckPermissionUseCase(rbacRepository);
  });

  it('debe otorgar acceso inmediato si el usuario es SuperAdmin', async () => {
    const hasPerm = await useCase.execute('u1', true, [
      'users.create',
      'users.delete',
    ]);
    expect(hasPerm).toBe(true);
  });

  it('debe otorgar acceso si no se requieren permisos específicos', async () => {
    const hasPerm = await useCase.execute('u1', false, []);
    expect(hasPerm).toBe(true);
  });

  it('debe verificar permisos con la notación por punto (users.create)', async () => {
    rbacRepository.setPermissions('u1', ['users.create', 'users.read']);

    const hasPermValid = await useCase.execute('u1', false, ['users.create']);
    expect(hasPermValid).toBe(true);

    const hasPermInvalid = await useCase.execute('u1', false, ['users.delete']);
    expect(hasPermInvalid).toBe(false);
  });
});
