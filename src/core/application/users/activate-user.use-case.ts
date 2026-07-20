import { BadRequestException } from '@nestjs/common';
import * as crypto from 'crypto';
import * as bcrypt from 'bcrypt';
import { IUserRepository } from '../../domain/repositories/user.repository.contract';
import { IPasswordResetRepository } from '../../domain/repositories/password-reset.repository.contract';

export interface ActivateUserDtoInput {
  token: string;
  newPassword: string;
}

export class ActivateUserUseCase {
  constructor(
    private readonly userRepo: IUserRepository,
    private readonly resetRepo: IPasswordResetRepository,
  ) {}

  async execute(input: ActivateUserDtoInput): Promise<{ message: string }> {
    const tokenHash = crypto
      .createHash('sha256')
      .update(input.token)
      .digest('hex');

    const resetToken = await this.resetRepo.findByTokenHash(tokenHash);
    if (!resetToken || resetToken.isUsed || resetToken.isExpired) {
      throw new BadRequestException(
        'El enlace de activación es inválido o ha caducado. Solicite un nuevo enlace de activación.',
      );
    }

    const user = await this.userRepo.findById(resetToken.userId);
    if (!user) {
      throw new BadRequestException(
        'El usuario asociado al enlace no fue encontrado.',
      );
    }

    const newPasswordHash = await bcrypt.hash(input.newPassword, 10);
    user.activate(newPasswordHash);
    resetToken.markAsUsed();

    await this.userRepo.update(user);
    await this.resetRepo.update(resetToken);

    return { message: 'Cuenta activada exitosamente.' };
  }
}
