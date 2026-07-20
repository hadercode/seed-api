import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, ILike } from 'typeorm';
import {
  IRoleRepository,
  FindRolesQueryOptions,
  FindRolesQueryResult,
} from '../../domain/repositories/role.repository.contract';
import { RoleOrmEntity } from './entities/role.orm-entity';
import { UserOrmEntity } from './entities/user.orm-entity';
import { Role } from '../../domain/entities/role.entity';

@Injectable()
export class TypeOrmRoleRepository implements IRoleRepository {
  constructor(
    @InjectRepository(RoleOrmEntity)
    private readonly roleRepo: Repository<RoleOrmEntity>,
    @InjectRepository(UserOrmEntity)
    private readonly userRepo: Repository<UserOrmEntity>,
  ) {}

  async create(role: Role): Promise<Role> {
    const entity = this.roleRepo.create({
      id: role.id,
      code: role.code,
      name: role.name,
      description: role.description,
      isActive: role.isActive,
      createdAt: role.createdAt,
      updatedAt: role.updatedAt,
      deletedAt: role.deletedAt,
      createdById: role.createdById,
    });

    const saved = await this.roleRepo.save(entity);
    return this.toDomain(saved);
  }

  async update(role: Role): Promise<Role> {
    const entity = await this.roleRepo.findOne({ where: { id: role.id } });
    if (!entity) {
      throw new Error(`Role with id ${role.id} not found for update`);
    }

    entity.name = role.name;
    entity.description = role.description;
    entity.isActive = role.isActive;
    entity.deletedAt = role.deletedAt;

    const saved = await this.roleRepo.save(entity);
    return this.toDomain(saved);
  }

  async findById(id: string): Promise<Role | null> {
    const entity = await this.roleRepo.findOne({ where: { id } });
    if (!entity) return null;
    return this.toDomain(entity);
  }

  async findByCode(code: string): Promise<Role | null> {
    const entity = await this.roleRepo.findOne({
      where: { code: code.toUpperCase() },
    });
    if (!entity) return null;
    return this.toDomain(entity);
  }

  async findAll(
    options: FindRolesQueryOptions = {},
  ): Promise<FindRolesQueryResult> {
    const page = options.page && options.page > 0 ? options.page : 1;
    const limit = options.limit && options.limit > 0 ? options.limit : 10;
    const skip = (page - 1) * limit;

    const qb = this.roleRepo.createQueryBuilder('role');

    if (options.isActive !== undefined) {
      qb.andWhere('role.isActive = :isActive', { isActive: options.isActive });
    }

    if (options.search && options.search.trim() !== '') {
      const searchTerm = `%${options.search.trim()}%`;
      qb.andWhere('(role.code ILIKE :search OR role.name ILIKE :search)', {
        search: searchTerm,
      });
    }

    qb.orderBy('role.createdAt', 'DESC');
    qb.skip(skip).take(limit);

    const [entities, total] = await qb.getManyAndCount();

    const roleIds = entities.map((e) => e.id);
    const userCounts = await this.getUserCountsForRoleIds(roleIds);

    const items = entities.map((e) => this.toDomain(e));

    return {
      items,
      total,
      userCounts,
    };
  }

  async getUserCountByRoleId(roleId: string): Promise<number> {
    const counts = await this.getUserCountsForRoleIds([roleId]);
    return counts[roleId] || 0;
  }

  async getUserCountsForRoleIds(
    roleIds: string[],
  ): Promise<Record<string, number>> {
    if (roleIds.length === 0) return {};

    const rawResults = await this.userRepo
      .createQueryBuilder('user')
      .innerJoin('user.roles', 'role')
      .select('role.id', 'roleId')
      .addSelect('COUNT(user.id)', 'count')
      .where('role.id IN (:...roleIds)', { roleIds })
      .andWhere('user.deletedAt IS NULL')
      .groupBy('role.id')
      .getRawMany();

    const counts: Record<string, number> = {};
    for (const id of roleIds) {
      counts[id] = 0;
    }
    for (const row of rawResults) {
      counts[row.roleId] = parseInt(row.count, 10);
    }

    return counts;
  }

  async delete(id: string): Promise<void> {
    await this.roleRepo.softDelete(id);
  }

  private toDomain(entity: RoleOrmEntity): Role {
    return new Role({
      id: entity.id,
      code: entity.code,
      name: entity.name,
      description: entity.description,
      isActive: entity.isActive,
      createdAt: entity.createdAt,
      updatedAt: entity.updatedAt,
      deletedAt: entity.deletedAt,
      createdById: entity.createdById,
    });
  }
}
