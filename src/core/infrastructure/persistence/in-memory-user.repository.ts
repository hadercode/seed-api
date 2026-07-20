import { Injectable } from '@nestjs/common';
import {
  IUserRepository,
  FindUsersOptions,
  PaginatedResult,
} from '../../domain/repositories/user.repository.contract';
import { User } from '../../domain/entities/user.entity';

@Injectable()
export class InMemoryUserRepository implements IUserRepository {
  private users: Map<string, User> = new Map();

  async findById(id: string): Promise<User | null> {
    const user = this.users.get(id);
    if (!user || user.isDeleted) return null;
    return user;
  }

  async findByEmail(email: string): Promise<User | null> {
    const normalizedEmail = email.toLowerCase().trim();
    for (const user of this.users.values()) {
      if (!user.isDeleted && user.email.toLowerCase() === normalizedEmail) {
        return user;
      }
    }
    return null;
  }

  async findAll(
    options: FindUsersOptions = {},
  ): Promise<PaginatedResult<User>> {
    let list = Array.from(this.users.values()).filter((u) => !u.isDeleted);

    if (options.search) {
      const search = options.search.toLowerCase();
      list = list.filter(
        (u) =>
          u.email.toLowerCase().includes(search) ||
          u.firstName.toLowerCase().includes(search) ||
          u.lastName.toLowerCase().includes(search),
      );
    }

    if (options.isActive !== undefined) {
      list = list.filter((u) => u.isActive === options.isActive);
    }

    if (options.roleId) {
      list = list.filter((u) => u.roles.some((r) => r.id === options.roleId));
    }

    const page = options.page && options.page > 0 ? options.page : 1;
    const limit = options.limit && options.limit > 0 ? options.limit : 10;
    const total = list.length;
    const startIndex = (page - 1) * limit;
    const data = list.slice(startIndex, startIndex + limit);

    return {
      data,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit) || 1,
    };
  }

  async save(user: User): Promise<void> {
    this.users.set(user.id, user);
  }

  async update(user: User): Promise<void> {
    this.users.set(user.id, user);
  }

  async softDelete(id: string): Promise<void> {
    const user = this.users.get(id);
    if (user) {
      user.softDelete();
      this.users.set(id, user);
    }
  }
}
