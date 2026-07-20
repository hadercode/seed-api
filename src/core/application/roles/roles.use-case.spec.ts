import { ConflictException, NotFoundException } from '@nestjs/common';
import { InMemoryRoleRepository } from '../../infrastructure/persistence/in-memory-role.repository';
import { CreateRoleUseCase } from './create-role.use-case';
import { GetRolesUseCase } from './get-roles.use-case';
import { GetRoleByIdUseCase } from './get-role-by-id.use-case';
import { UpdateRoleUseCase } from './update-role.use-case';
import { ToggleRoleStatusUseCase } from './toggle-role-status.use-case';
import { DeleteRoleUseCase } from './delete-role.use-case';

describe('Roles Use Cases', () => {
  let roleRepo: InMemoryRoleRepository;
  let createRoleUseCase: CreateRoleUseCase;
  let getRolesUseCase: GetRolesUseCase;
  let getRoleByIdUseCase: GetRoleByIdUseCase;
  let updateRoleUseCase: UpdateRoleUseCase;
  let toggleRoleStatusUseCase: ToggleRoleStatusUseCase;
  let deleteRoleUseCase: DeleteRoleUseCase;

  beforeEach(() => {
    roleRepo = new InMemoryRoleRepository();
    createRoleUseCase = new CreateRoleUseCase(roleRepo);
    getRolesUseCase = new GetRolesUseCase(roleRepo);
    getRoleByIdUseCase = new GetRoleByIdUseCase(roleRepo);
    updateRoleUseCase = new UpdateRoleUseCase(roleRepo);
    toggleRoleStatusUseCase = new ToggleRoleStatusUseCase(roleRepo);
    deleteRoleUseCase = new DeleteRoleUseCase(roleRepo);
  });

  describe('CreateRoleUseCase', () => {
    it('debe crear un nuevo rol exitosamente', async () => {
      const role = await createRoleUseCase.execute({
        code: 'AUDITOR',
        name: 'Auditor de Operaciones',
        description: 'Acceso de lectura para auditorías',
      });

      expect(role.id).toBeDefined();
      expect(role.code).toBe('AUDITOR');
      expect(role.name).toBe('Auditor de Operaciones');
      expect(role.isActive).toBe(true);
    });

    it('debe lanzar ConflictException si el código ya existe', async () => {
      await createRoleUseCase.execute({
        code: 'ADMIN',
        name: 'Administrador',
      });

      await expect(
        createRoleUseCase.execute({
          code: 'admin',
          name: 'Otro Admin',
        }),
      ).rejects.toThrow(ConflictException);
    });
  });

  describe('GetRolesUseCase', () => {
    it('debe listar roles paginados', async () => {
      await createRoleUseCase.execute({ code: 'ROLE1', name: 'Rol 1' });
      await createRoleUseCase.execute({ code: 'ROLE2', name: 'Rol 2' });

      const result = await getRolesUseCase.execute({ page: 1, limit: 10 });
      expect(result.items.length).toBe(2);
      expect(result.meta.total).toBe(2);
    });
  });

  describe('GetRoleByIdUseCase', () => {
    it('debe retornar un rol existente', async () => {
      const created = await createRoleUseCase.execute({
        code: 'ROLE1',
        name: 'Rol 1',
      });
      const result = await getRoleByIdUseCase.execute(created.id);
      expect(result.role.id).toBe(created.id);
      expect(result.usersCount).toBe(0);
    });

    it('debe lanzar NotFoundException si no existe', async () => {
      await expect(getRoleByIdUseCase.execute('invalid-id')).rejects.toThrow(
        NotFoundException,
      );
    });
  });

  describe('UpdateRoleUseCase', () => {
    it('debe actualizar nombre y descripción del rol', async () => {
      const created = await createRoleUseCase.execute({
        code: 'ROLE1',
        name: 'Original',
      });
      const updated = await updateRoleUseCase.execute({
        id: created.id,
        name: 'Modificado',
        description: 'Nueva desc',
      });

      expect(updated.role.name).toBe('Modificado');
      expect(updated.role.description).toBe('Nueva desc');
      expect(updated.role.code).toBe('ROLE1'); // Inmutable
    });
  });

  describe('ToggleRoleStatusUseCase', () => {
    it('debe inactivar un rol activo', async () => {
      const created = await createRoleUseCase.execute({
        code: 'ROLE1',
        name: 'Original',
      });
      const toggled = await toggleRoleStatusUseCase.execute({
        id: created.id,
        isActive: false,
      });

      expect(toggled.isActive).toBe(false);
    });
  });

  describe('DeleteRoleUseCase', () => {
    it('debe eliminar un rol sin usuarios asignados', async () => {
      const created = await createRoleUseCase.execute({
        code: 'ROLE1',
        name: 'Original',
      });
      await deleteRoleUseCase.execute(created.id);

      await expect(getRoleByIdUseCase.execute(created.id)).rejects.toThrow(
        NotFoundException,
      );
    });

    it('debe lanzar ConflictException si el rol tiene usuarios asignados', async () => {
      const created = await createRoleUseCase.execute({
        code: 'ROLE1',
        name: 'Original',
      });
      roleRepo.userRoleAssignments.set(created.id, ['user-id-1']);

      await expect(deleteRoleUseCase.execute(created.id)).rejects.toThrow(
        ConflictException,
      );
    });
  });
});
