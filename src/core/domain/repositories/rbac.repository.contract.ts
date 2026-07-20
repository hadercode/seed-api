import { Role } from '../entities/role.entity';

export const RBAC_REPOSITORY = 'RBAC_REPOSITORY';

export interface PermissionDto {
  id: string;
  code: string;
  module: string;
  description: string | null;
}

export interface IRbacRepository {
  getUserPermissionCodes(userId: string): Promise<string[]>;
  userHasPermissions(
    userId: string,
    requiredPermissions: string[],
  ): Promise<boolean>;
  findRoleById(id: string): Promise<Role | null>;
  findRolesByIds(ids: string[]): Promise<Role[]>;
  findAllRoles(): Promise<Role[]>;

  getAllPermissions(): Promise<PermissionDto[]>;
  getPermissionsByModules(modules: string[]): Promise<PermissionDto[]>;
  syncRolePermissions(
    roleIds: string[],
    permissionCodes: string[],
  ): Promise<void>;
  applyUserOverrides(
    userIds: string[],
    grants: string[],
    denies: string[],
    resets: string[],
  ): Promise<void>;
}
