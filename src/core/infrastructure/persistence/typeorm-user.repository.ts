import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { User } from '../../domain/entities/user.entity';
import { Role } from '../../domain/entities/role.entity';
import {
  IUserRepository,
  FindUsersOptions,
  PaginatedResult,
} from '../../domain/repositories/user.repository.contract';
import { UserOrmEntity } from './entities/user.orm-entity';
import { RoleOrmEntity } from './entities/role.orm-entity';

@Injectable()
export class TypeOrmUserRepository implements IUserRepository {
  constructor(
    @InjectRepository(UserOrmEntity)
    private readonly userRepo: Repository<UserOrmEntity>,
  ) {}

  async findById(id: string): Promise<User | null> {
    const entity = await this.userRepo.findOne({
      where: { id },
      relations: { roles: true },
    });

    if (!entity) return null;
    return this.toDomain(entity);
  }

  async findByEmail(email: string): Promise<User | null> {
    const entity = await this.userRepo.findOne({
      where: { email: email.toLowerCase() },
      relations: { roles: true },
    });

    if (!entity) return null;
    return this.toDomain(entity);
  }

  async findAll(
    options: FindUsersOptions = {},
  ): Promise<PaginatedResult<User>> {
    const page = options.page && options.page > 0 ? options.page : 1;
    const limit = options.limit && options.limit > 0 ? options.limit : 10;
    const skip = (page - 1) * limit;

    const query = this.userRepo
      .createQueryBuilder('user')
      .leftJoinAndSelect('user.roles', 'role')
      .where('user.deleted_at IS NULL');

    if (options.search) {
      const search = `%${options.search.toLowerCase()}%`;
      query.andWhere(
        '(LOWER(user.email) LIKE :search OR LOWER(user.first_name) LIKE :search OR LOWER(user.last_name) LIKE :search)',
        { search },
      );
    }

    if (options.isActive !== undefined) {
      query.andWhere('user.is_active = :isActive', {
        isActive: options.isActive,
      });
    }

    if (options.roleId) {
      query.andWhere('role.id = :roleId', { roleId: options.roleId });
    }

    query.orderBy('user.created_at', 'DESC');
    query.skip(skip).take(limit);

    const [entities, total] = await query.getManyAndCount();

    return {
      data: entities.map((entity) => this.toDomain(entity)),
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit) || 1,
    };
  }

  async save(user: User): Promise<void> {
    const entity = this.toOrm(user);
    await this.userRepo.save(entity);
  }

  async update(user: User): Promise<void> {
    const entity = this.toOrm(user);
    await this.userRepo.save(entity);
  }

  async softDelete(id: string): Promise<void> {
    await this.userRepo.update(id, {
      deletedAt: new Date(),
      isActive: false,
    });
  }

  private toDomain(entity: UserOrmEntity): User {
    const roles = entity.roles
      ? entity.roles.map(
          (r) =>
            new Role({
              id: r.id,
              code: r.code,
              name: r.name,
              description: r.description,
              createdAt: r.createdAt,
              updatedAt: r.updatedAt,
              deletedAt: r.deletedAt,
              createdById: r.createdById,
            }),
        )
      : [];

    return new User({
      id: entity.id,
      email: entity.email,
      passwordHash: entity.passwordHash,
      firstName: entity.firstName,
      lastName: entity.lastName,
      isActive: entity.isActive,
      isSuperAdmin: entity.isSuperAdmin,
      createdAt: entity.createdAt,
      updatedAt: entity.updatedAt,
      deletedAt: entity.deletedAt,
      createdById: entity.createdById,
      roles,
    });
  }

  private toOrm(domain: User): UserOrmEntity {
    const entity = new UserOrmEntity();
    entity.id = domain.id;
    entity.email = domain.email.toLowerCase();
    entity.passwordHash = domain.passwordHash;
    entity.firstName = domain.firstName;
    entity.lastName = domain.lastName;
    entity.isActive = domain.isActive;
    entity.isSuperAdmin = domain.isSuperAdmin;
    entity.createdAt = domain.createdAt;
    entity.updatedAt = domain.updatedAt;
    entity.deletedAt = domain.deletedAt;
    entity.createdById = domain.createdById;
    entity.roles = domain.roles.map((r) => {
      const roleOrm = new RoleOrmEntity();
      roleOrm.id = r.id;
      return roleOrm;
    });
    return entity;
  }
}
