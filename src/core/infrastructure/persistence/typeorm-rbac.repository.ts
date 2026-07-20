import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, In, DataSource } from 'typeorm';
import {
  IRbacRepository,
  PermissionDto,
} from '../../domain/repositories/rbac.repository.contract';
import { UserOrmEntity } from './entities/user.orm-entity';
import { RoleOrmEntity } from './entities/role.orm-entity';
import { PermissionOrmEntity } from './entities/permission.orm-entity';
import { UserPermissionOrmEntity } from './entities/user-permission.orm-entity';
import { Role } from '../../domain/entities/role.entity';

@Injectable()
export class TypeOrmRbacRepository implements IRbacRepository {
  constructor(
    @InjectRepository(UserOrmEntity)
    private readonly userRepo: Repository<UserOrmEntity>,
    @InjectRepository(RoleOrmEntity)
    private readonly roleRepo: Repository<RoleOrmEntity>,
    @InjectRepository(PermissionOrmEntity)
    private readonly permissionRepo: Repository<PermissionOrmEntity>,
    @InjectRepository(UserPermissionOrmEntity)
    private readonly userPermissionRepo: Repository<UserPermissionOrmEntity>,
    private readonly dataSource: DataSource,
  ) {}

  async getUserPermissionCodes(userId: string): Promise<string[]> {
    const user = await this.userRepo.findOne({
      where: { id: userId },
      relations: {
        roles: { permissions: true },
        userPermissions: { permission: true },
      },
    });

    if (!user) return [];

    const permissionCodesSet = new Set<string>();

    if (user.roles) {
      for (const role of user.roles) {
        if (role.permissions) {
          for (const permission of role.permissions) {
            permissionCodesSet.add(permission.code);
          }
        }
      }
    }

    if (user.userPermissions) {
      for (const override of user.userPermissions) {
        if (override.permission) {
          if (override.isGranted) {
            permissionCodesSet.add(override.permission.code);
          } else {
            permissionCodesSet.delete(override.permission.code);
          }
        }
      }
    }

    return Array.from(permissionCodesSet);
  }

  async userHasPermissions(
    userId: string,
    requiredPermissions: string[],
  ): Promise<boolean> {
    if (requiredPermissions.length === 0) return true;

    const userPermissions = await this.getUserPermissionCodes(userId);
    return requiredPermissions.every((perm) => userPermissions.includes(perm));
  }

  async findRoleById(id: string): Promise<Role | null> {
    const entity = await this.roleRepo.findOne({ where: { id } });
    if (!entity) return null;
    return this.toDomainRole(entity);
  }

  async findRolesByIds(ids: string[]): Promise<Role[]> {
    if (ids.length === 0) return [];
    const entities = await this.roleRepo.find({
      where: { id: In(ids) },
    });
    return entities.map((e) => this.toDomainRole(e));
  }

  async findAllRoles(): Promise<Role[]> {
    const entities = await this.roleRepo.find();
    return entities.map((e) => this.toDomainRole(e));
  }

  async getAllPermissions(): Promise<PermissionDto[]> {
    const permissions = await this.permissionRepo.find();
    return permissions.map((p) => ({
      id: p.id,
      code: p.code,
      module: p.module,
      description: p.description,
    }));
  }

  async getPermissionsByModules(modules: string[]): Promise<PermissionDto[]> {
    if (modules.length === 0) return [];
    const permissions = await this.permissionRepo.find({
      where: { module: In(modules) },
    });
    return permissions.map((p) => ({
      id: p.id,
      code: p.code,
      module: p.module,
      description: p.description,
    }));
  }

  async syncRolePermissions(
    roleIds: string[],
    permissionCodes: string[],
  ): Promise<void> {
    if (roleIds.length === 0) return;

    let permissions: PermissionOrmEntity[] = [];
    if (permissionCodes.length > 0) {
      permissions = await this.permissionRepo.find({
        where: { code: In(permissionCodes) },
      });
    }

    const roles = await this.roleRepo.find({
      where: { id: In(roleIds) },
    });

    for (const role of roles) {
      role.permissions = permissions;
    }

    await this.roleRepo.save(roles);
  }

  async applyUserOverrides(
    userIds: string[],
    grants: string[],
    denies: string[],
    resets: string[],
  ): Promise<void> {
    if (userIds.length === 0) return;

    const allCodes = [...new Set([...grants, ...denies, ...resets])];
    if (allCodes.length === 0) return;

    const permissions = await this.permissionRepo.find({
      where: { code: In(allCodes) },
    });

    const getPermissionId = (code: string) =>
      permissions.find((p) => p.code === code)?.id;

    await this.dataSource.transaction(async (manager) => {
      const resetIds = resets
        .map(getPermissionId)
        .filter((id): id is string => !!id);
      if (resetIds.length > 0) {
        await manager.delete(UserPermissionOrmEntity, {
          userId: In(userIds),
          permissionId: In(resetIds),
        });
      }

      const upsertOverrides = async (codes: string[], isGranted: boolean) => {
        const ids = codes
          .map(getPermissionId)
          .filter((id): id is string => !!id);
        if (ids.length === 0) return;

        const values = userIds.flatMap((userId) =>
          ids.map((permissionId) => ({
            userId,
            permissionId,
            isGranted,
          })),
        );

        await manager
          .createQueryBuilder()
          .insert()
          .into(UserPermissionOrmEntity)
          .values(values)
          .orUpdate(['is_granted'], ['user_id', 'permission_id'])
          .execute();
      };

      await upsertOverrides(grants, true);
      await upsertOverrides(denies, false);
    });
  }

  private toDomainRole(entity: RoleOrmEntity): Role {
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
