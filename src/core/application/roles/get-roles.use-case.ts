import {
  IRoleRepository,
  FindRolesQueryOptions,
} from '../../domain/repositories/role.repository.contract';
import { Role } from '../../domain/entities/role.entity';

export interface GetRolesResult {
  items: Array<{
    role: Role;
    usersCount: number;
  }>;
  meta: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  };
}

export class GetRolesUseCase {
  constructor(private readonly roleRepo: IRoleRepository) {}

  async execute(options: FindRolesQueryOptions = {}): Promise<GetRolesResult> {
    const page = options.page && options.page > 0 ? options.page : 1;
    const limit = options.limit && options.limit > 0 ? options.limit : 10;

    const result = await this.roleRepo.findAll({
      ...options,
      page,
      limit,
    });

    const items = result.items.map((role) => ({
      role,
      usersCount: result.userCounts[role.id] || 0,
    }));

    const totalPages = Math.ceil(result.total / limit) || 1;

    return {
      items,
      meta: {
        total: result.total,
        page,
        limit,
        totalPages,
      },
    };
  }
}
