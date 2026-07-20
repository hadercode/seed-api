export const RBAC_REPOSITORY = 'RBAC_REPOSITORY';

export interface IRbacRepository {
  getUserPermissionCodes(userId: string): Promise<string[]>;
  userHasPermissions(userId: string, requiredPermissions: string[]): Promise<boolean>;
}
