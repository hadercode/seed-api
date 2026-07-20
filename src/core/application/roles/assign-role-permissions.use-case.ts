import { Injectable, Inject, NotFoundException } from '@nestjs/common';
import * as rbacRepositoryContract from '../../domain/repositories/rbac.repository.contract';

export interface AssignRolePermissionsCommand {
  roleIds: string[];
  permissions?: string[];
  modules?: string[];
}

@Injectable()
export class AssignRolePermissionsUseCase {
  constructor(
    @Inject(rbacRepositoryContract.RBAC_REPOSITORY)
    private readonly rbacRepository: rbacRepositoryContract.IRbacRepository,
  ) {}

  async execute(command: AssignRolePermissionsCommand): Promise<void> {
    const { roleIds, permissions = [], modules = [] } = command;

    if (roleIds.length === 0) return;

    // Verificar que los roles existan
    const existingRoles = await this.rbacRepository.findRolesByIds(roleIds);
    if (existingRoles.length !== roleIds.length) {
      throw new NotFoundException('Uno o más roles proporcionados no existen.');
    }

    // Resolver códigos de permisos por módulo
    let modulePermissionCodes: string[] = [];
    if (modules.length > 0) {
      const modulePerms =
        await this.rbacRepository.getPermissionsByModules(modules);
      modulePermissionCodes = modulePerms.map((p) => p.code);
    }

    // Unificar todos los permisos requeridos sin duplicados
    const allRequiredCodes = [
      ...new Set([...permissions, ...modulePermissionCodes]),
    ];

    // Sincronizar en repositorio
    await this.rbacRepository.syncRolePermissions(roleIds, allRequiredCodes);
  }
}
