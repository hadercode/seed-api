import { IUserRepository } from '../../domain/repositories/user.repository.contract';
import { IPasswordResetRepository } from '../../domain/repositories/password-reset.repository.contract';
import { DomainException } from '../../domain/exceptions/domain.exception';
import { createHash } from 'crypto';
import * as bcrypt from 'bcrypt';

export interface ResetPasswordCommand {
  tokenRaw: string;
  newPasswordRaw: string;
}

export class ResetPasswordUseCase {
  constructor(
    private readonly userRepository: IUserRepository,
    private readonly passwordResetRepository: IPasswordResetRepository,
  ) {}

  async execute(command: ResetPasswordCommand): Promise<void> {
    const tokenHash = createHash('sha256').update(command.tokenRaw).digest('hex');

    const resetRecord = await this.passwordResetRepository.findByTokenHash(tokenHash);
    if (!resetRecord || resetRecord.isUsed || resetRecord.isExpired) {
      throw new DomainException('El token de restablecimiento es inválido o ha caducado');
    }

    const user = await this.userRepository.findById(resetRecord.userId);
    if (!user || !user.isActive || user.isDeleted) {
      throw new DomainException('El usuario asociado no está activo');
    }

    const newHash = await bcrypt.hash(command.newPasswordRaw, 10);
    user.updatePassword(newHash);
    resetRecord.markAsUsed();

    await this.userRepository.update(user);
    await this.passwordResetRepository.update(resetRecord);
  }
}
