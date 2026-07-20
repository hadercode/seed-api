import { Injectable } from '@nestjs/common';
import {
  IRbacRepository,
  PermissionDto,
} from '../../domain/repositories/rbac.repository.contract';
import { Role } from '../../domain/entities/role.entity';

@Injectable()
export class InMemoryRbacRepository implements IRbacRepository {
  private userPermissions: Map<string, Set<string>> = new Map();
  private roles: Map<string, Role> = new Map();

  async getUserPermissionCodes(userId: string): Promise<string[]> {
    const permissions = this.userPermissions.get(userId);
    return permissions ? Array.from(permissions) : [];
  }

  async userHasPermissions(
    userId: string,
    requiredPermissions: string[],
  ): Promise<boolean> {
    const userPerms = this.userPermissions.get(userId);
    if (!userPerms) return false;
    return requiredPermissions.every((perm) => userPerms.has(perm));
  }

  async findRoleById(id: string): Promise<Role | null> {
    return this.roles.get(id) || null;
  }

  async findRolesByIds(ids: string[]): Promise<Role[]> {
    const result: Role[] = [];
    for (const id of ids) {
      const role = this.roles.get(id);
      if (role) result.push(role);
    }
    return result;
  }

  async findAllRoles(): Promise<Role[]> {
    return Array.from(this.roles.values());
  }

  async getAllPermissions(): Promise<PermissionDto[]> {
    return [];
  }

  async getPermissionsByModules(modules: string[]): Promise<PermissionDto[]> {
    return [];
  }

  async syncRolePermissions(
    roleIds: string[],
    permissionCodes: string[],
  ): Promise<void> {}
  async applyUserOverrides(
    userIds: string[],
    grants: string[],
    denies: string[],
    resets: string[],
  ): Promise<void> {}

  setPermissions(userId: string, permissions: string[]): void {
    this.userPermissions.set(userId, new Set(permissions));
  }

  addRole(role: Role): void {
    this.roles.set(role.id, role);
  }
}
