import { Injectable } from '@nestjs/common';
import { IRbacRepository } from '../../domain/repositories/rbac.repository.contract';

@Injectable()
export class InMemoryRbacRepository implements IRbacRepository {
  private userPermissions: Map<string, Set<string>> = new Map();

  async getUserPermissionCodes(userId: string): Promise<string[]> {
    const permissions = this.userPermissions.get(userId);
    return permissions ? Array.from(permissions) : [];
  }

  async userHasPermissions(userId: string, requiredPermissions: string[]): Promise<boolean> {
    const userPerms = this.userPermissions.get(userId);
    if (!userPerms) return false;
    return requiredPermissions.every((perm) => userPerms.has(perm));
  }

  // Método helper para tests o asignación de permisos
  setPermissions(userId: string, permissions: string[]): void {
    this.userPermissions.set(userId, new Set(permissions));
  }
}
