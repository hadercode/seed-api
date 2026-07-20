import { Injectable, Inject } from '@nestjs/common';
import * as rbacRepositoryContract from '../../domain/repositories/rbac.repository.contract';

export interface GroupedPermissionsResult {
  [module: string]: rbacRepositoryContract.PermissionDto[];
}

@Injectable()
export class GetGroupedPermissionsUseCase {
  constructor(
    @Inject(rbacRepositoryContract.RBAC_REPOSITORY)
    private readonly rbacRepository: rbacRepositoryContract.IRbacRepository,
  ) {}

  async execute(): Promise<GroupedPermissionsResult> {
    const permissions = await this.rbacRepository.getAllPermissions();

    return permissions.reduce((acc, permission) => {
      const { module } = permission;
      if (!acc[module]) {
        acc[module] = [];
      }
      acc[module].push(permission);
      return acc;
    }, {} as GroupedPermissionsResult);
  }
}
