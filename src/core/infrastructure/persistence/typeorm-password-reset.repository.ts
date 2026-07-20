import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { IPasswordResetRepository } from '../../domain/repositories/password-reset.repository.contract';
import { PasswordReset } from '../../domain/entities/password-reset.entity';
import { PasswordResetOrmEntity } from './entities/password-reset.orm-entity';

@Injectable()
export class TypeOrmPasswordResetRepository implements IPasswordResetRepository {
  constructor(
    @InjectRepository(PasswordResetOrmEntity)
    private readonly resetRepo: Repository<PasswordResetOrmEntity>,
  ) {}

  async findByTokenHash(tokenHash: string): Promise<PasswordReset | null> {
    const entity = await this.resetRepo.findOne({
      where: { tokenHash },
    });

    if (!entity) return null;
    return this.toDomain(entity);
  }

  async save(reset: PasswordReset): Promise<void> {
    const entity = this.toOrm(reset);
    await this.resetRepo.save(entity);
  }

  async update(reset: PasswordReset): Promise<void> {
    const entity = this.toOrm(reset);
    await this.resetRepo.save(entity);
  }

  async invalidatePreviousForUser(userId: string): Promise<void> {
    await this.resetRepo.update(
      { userId },
      { usedAt: new Date() },
    );
  }

  private toDomain(entity: PasswordResetOrmEntity): PasswordReset {
    return new PasswordReset({
      id: entity.id,
      userId: entity.userId,
      tokenHash: entity.tokenHash,
      expiresAt: entity.expiresAt,
      usedAt: entity.usedAt,
      createdAt: entity.createdAt,
    });
  }

  private toOrm(domain: PasswordReset): PasswordResetOrmEntity {
    const entity = new PasswordResetOrmEntity();
    entity.id = domain.id;
    entity.userId = domain.userId;
    entity.tokenHash = domain.tokenHash;
    entity.expiresAt = domain.expiresAt;
    entity.usedAt = domain.isUsed ? new Date() : null;
    entity.createdAt = domain.createdAt;
    return entity;
  }
}
