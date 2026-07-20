import { Injectable, Inject, NotFoundException } from '@nestjs/common';
import * as userRepositoryContract from '../../domain/repositories/user.repository.contract';
import * as rbacRepositoryContract from '../../domain/repositories/rbac.repository.contract';

export interface OverrideUserPermissionsCommand {
  userIds: string[];
  grantPermissions?: string[];
  grantModules?: string[];
  denyPermissions?: string[];
  denyModules?: string[];
  resetPermissions?: string[];
  resetModules?: string[];
}

@Injectable()
export class OverrideUserPermissionsUseCase {
  constructor(
    @Inject(userRepositoryContract.USER_REPOSITORY)
    private readonly userRepository: userRepositoryContract.IUserRepository,
    @Inject(rbacRepositoryContract.RBAC_REPOSITORY)
    private readonly rbacRepository: rbacRepositoryContract.IRbacRepository,
  ) {}

  async execute(command: OverrideUserPermissionsCommand): Promise<void> {
    const {
      userIds,
      grantPermissions = [],
      grantModules = [],
      denyPermissions = [],
      denyModules = [],
      resetPermissions = [],
      resetModules = [],
    } = command;

    if (userIds.length === 0) return;

    // Verificar que los usuarios existan
    const users = await Promise.all(
      userIds.map((id) => this.userRepository.findById(id)),
    );
    if (users.some((user) => !user)) {
      throw new NotFoundException(
        'Uno o más usuarios proporcionados no existen.',
      );
    }

    // Función auxiliar para resolver módulos a códigos
    const resolveModulesToCodes = async (
      modules: string[],
    ): Promise<string[]> => {
      if (modules.length === 0) return [];
      const perms = await this.rbacRepository.getPermissionsByModules(modules);
      return perms.map((p) => p.code);
    };

    const grantModuleCodes = await resolveModulesToCodes(grantModules);
    const denyModuleCodes = await resolveModulesToCodes(denyModules);
    const resetModuleCodes = await resolveModulesToCodes(resetModules);

    // Unificar códigos (individuales + por módulo)
    const allGrants = [...new Set([...grantPermissions, ...grantModuleCodes])];
    const allDenies = [...new Set([...denyPermissions, ...denyModuleCodes])];
    const allResets = [...new Set([...resetPermissions, ...resetModuleCodes])];

    // Limpiar conflictos:
    // Si algo está en reset, no debería estar en grant ni deny (el reset tiene precedencia en caso de que envíen datos contradictorios)
    // Opcionalmente: Si está en grant y deny a la vez, podríamos priorizar deny o lanzar error.
    // Optaremos por priorizar deny sobre grant, y reset sobre todo (limpia el override).

    const finalResets = new Set(allResets);

    const finalDenies = new Set(allDenies);
    finalResets.forEach((c) => finalDenies.delete(c));

    const finalGrants = new Set(allGrants);
    finalResets.forEach((c) => finalGrants.delete(c));
    finalDenies.forEach((c) => finalGrants.delete(c));

    await this.rbacRepository.applyUserOverrides(
      userIds,
      Array.from(finalGrants),
      Array.from(finalDenies),
      Array.from(finalResets),
    );
  }
}
