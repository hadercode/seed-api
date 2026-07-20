import { Injectable } from '@nestjs/common';
import { IPasswordResetRepository } from '../../domain/repositories/password-reset.repository.contract';
import { PasswordReset } from '../../domain/entities/password-reset.entity';

@Injectable()
export class InMemoryPasswordResetRepository implements IPasswordResetRepository {
  private resets: Map<string, PasswordReset> = new Map();

  async findByTokenHash(tokenHash: string): Promise<PasswordReset | null> {
    for (const reset of this.resets.values()) {
      if (reset.tokenHash === tokenHash) {
        return reset;
      }
    }
    return null;
  }

  async save(reset: PasswordReset): Promise<void> {
    this.resets.set(reset.id, reset);
  }

  async update(reset: PasswordReset): Promise<void> {
    this.resets.set(reset.id, reset);
  }

  async invalidatePreviousForUser(userId: string): Promise<void> {
    for (const reset of this.resets.values()) {
      if (reset.userId === userId && !reset.isUsed) {
        reset.markAsUsed();
        this.resets.set(reset.id, reset);
      }
    }
  }
}
