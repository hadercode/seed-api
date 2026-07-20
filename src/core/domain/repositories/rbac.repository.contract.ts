import { Role } from '../entities/role.entity';

export const RBAC_REPOSITORY = 'RBAC_REPOSITORY';

export interface IRbacRepository {
  getUserPermissionCodes(userId: string): Promise<string[]>;
  userHasPermissions(userId: string, requiredPermissions: string[]): Promise<boolean>;
  findRoleById(id: string): Promise<Role | null>;
  findRolesByIds(ids: string[]): Promise<Role[]>;
  findAllRoles(): Promise<Role[]>;
}

