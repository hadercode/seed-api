import { NotFoundException, BadRequestException } from '@nestjs/common';
import * as crypto from 'crypto';
import { User } from '../../domain/entities/user.entity';
import { PasswordReset } from '../../domain/entities/password-reset.entity';
import { IUserRepository } from '../../domain/repositories/user.repository.contract';
import { IPasswordResetRepository } from '../../domain/repositories/password-reset.repository.contract';

export interface ResendActivationResult {
  user: User;
  rawActivationToken: string;
  expiresAt: Date;
}

export class ResendActivationUseCase {
  constructor(
    private readonly userRepo: IUserRepository,
    private readonly resetRepo: IPasswordResetRepository,
  ) {}

  async execute(userId: string): Promise<ResendActivationResult> {
    const user = await this.userRepo.findById(userId);
    if (!user) {
      throw new NotFoundException('Usuario no encontrado.');
    }

    if (user.isActive) {
      throw new BadRequestException(
        'La cuenta del usuario ya se encuentra activa.',
      );
    }

    const rawToken = crypto.randomBytes(32).toString('hex');
    const tokenHash = crypto
      .createHash('sha256')
      .update(rawToken)
      .digest('hex');
    const expiresAt = new Date(Date.now() + 48 * 60 * 60 * 1000); // 48 hours

    await this.resetRepo.invalidatePreviousForUser(user.id);

    const passwordReset = new PasswordReset({
      id: crypto.randomUUID(),
      userId: user.id,
      tokenHash,
      expiresAt,
    });

    await this.resetRepo.save(passwordReset);

    return {
      user,
      rawActivationToken: rawToken,
      expiresAt,
    };
  }
}
