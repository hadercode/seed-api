import { Role } from '../entities/role.entity';

export const ROLE_REPOSITORY = 'ROLE_REPOSITORY';

export interface FindRolesQueryOptions {
  page?: number;
  limit?: number;
  search?: string;
  isActive?: boolean;
}

export interface FindRolesQueryResult {
  items: Role[];
  total: number;
  userCounts: Record<string, number>;
}

export interface IRoleRepository {
  create(role: Role): Promise<Role>;
  update(role: Role): Promise<Role>;
  findById(id: string): Promise<Role | null>;
  findByCode(code: string): Promise<Role | null>;
  findAll(options?: FindRolesQueryOptions): Promise<FindRolesQueryResult>;
  getUserCountByRoleId(roleId: string): Promise<number>;
  getUserCountsForRoleIds(roleIds: string[]): Promise<Record<string, number>>;
  delete(id: string): Promise<void>;
}
