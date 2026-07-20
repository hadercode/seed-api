import {
  IRoleRepository,
  FindRolesQueryOptions,
  FindRolesQueryResult,
} from '../../domain/repositories/role.repository.contract';
import { Role } from '../../domain/entities/role.entity';

export class InMemoryRoleRepository implements IRoleRepository {
  public roles: Role[] = [];
  public userRoleAssignments: Map<string, string[]> = new Map(); // roleId -> userIds[]

  async create(role: Role): Promise<Role> {
    this.roles.push(role);
    return role;
  }

  async update(role: Role): Promise<Role> {
    const index = this.roles.findIndex((r) => r.id === role.id);
    if (index !== -1) {
      this.roles[index] = role;
    }
    return role;
  }

  async findById(id: string): Promise<Role | null> {
    const role = this.roles.find((r) => r.id === id && !r.isDeleted);
    return role || null;
  }

  async findByCode(code: string): Promise<Role | null> {
    const uppercaseCode = code.toUpperCase();
    const role = this.roles.find(
      (r) => r.code === uppercaseCode && !r.isDeleted,
    );
    return role || null;
  }

  async findAll(
    options: FindRolesQueryOptions = {},
  ): Promise<FindRolesQueryResult> {
    let filtered = this.roles.filter((r) => !r.isDeleted);

    if (options.isActive !== undefined) {
      filtered = filtered.filter((r) => r.isActive === options.isActive);
    }

    if (options.search && options.search.trim() !== '') {
      const searchLower = options.search.trim().toLowerCase();
      filtered = filtered.filter(
        (r) =>
          r.code.toLowerCase().includes(searchLower) ||
          r.name.toLowerCase().includes(searchLower),
      );
    }

    const total = filtered.length;
    const page = options.page && options.page > 0 ? options.page : 1;
    const limit = options.limit && options.limit > 0 ? options.limit : 10;
    const startIndex = (page - 1) * limit;

    const items = filtered.slice(startIndex, startIndex + limit);
    const roleIds = items.map((i) => i.id);
    const userCounts = await this.getUserCountsForRoleIds(roleIds);

    return {
      items,
      total,
      userCounts,
    };
  }

  async getUserCountByRoleId(roleId: string): Promise<number> {
    const userIds = this.userRoleAssignments.get(roleId) || [];
    return userIds.length;
  }

  async getUserCountsForRoleIds(
    roleIds: string[],
  ): Promise<Record<string, number>> {
    const counts: Record<string, number> = {};
    for (const id of roleIds) {
      counts[id] = (this.userRoleAssignments.get(id) || []).length;
    }
    return counts;
  }

  async delete(id: string): Promise<void> {
    const role = await this.findById(id);
    if (role) {
      role.softDelete();
    }
  }
}
