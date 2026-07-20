import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, In } from 'typeorm';
import { IRbacRepository } from '../../domain/repositories/rbac.repository.contract';
import { UserOrmEntity } from './entities/user.orm-entity';
import { RoleOrmEntity } from './entities/role.orm-entity';
import { Role } from '../../domain/entities/role.entity';

@Injectable()
export class TypeOrmRbacRepository implements IRbacRepository {
  constructor(
    @InjectRepository(UserOrmEntity)
    private readonly userRepo: Repository<UserOrmEntity>,
    @InjectRepository(RoleOrmEntity)
    private readonly roleRepo: Repository<RoleOrmEntity>,
  ) {}

  async getUserPermissionCodes(userId: string): Promise<string[]> {
    const user = await this.userRepo.findOne({
      where: { id: userId },
      relations: { roles: { permissions: true } },
    });

    if (!user || !user.roles) return [];

    const permissionCodesSet = new Set<string>();
    for (const role of user.roles) {
      if (role.permissions) {
        for (const permission of role.permissions) {
          permissionCodesSet.add(permission.code);
        }
      }
    }

    return Array.from(permissionCodesSet);
  }

  async userHasPermissions(userId: string, requiredPermissions: string[]): Promise<boolean> {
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
