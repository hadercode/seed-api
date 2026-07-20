import { IUserRepository } from '../../domain/repositories/user.repository.contract';
import { IPasswordResetRepository } from '../../domain/repositories/password-reset.repository.contract';
import { DomainException } from '../../domain/exceptions/domain.exception';
import { MessageHelper } from '../../infrastructure/http/helpers/i18n-message.helper';
import { createHash } from 'crypto';
import * as bcrypt from 'bcrypt';

export interface ResetPasswordCommand {
  tokenRaw: string;
  newPasswordRaw: string;
  lang?: string;
}

export class ResetPasswordUseCase {
  constructor(
    private readonly userRepository: IUserRepository,
    private readonly passwordResetRepository: IPasswordResetRepository,
  ) {}

  async execute(command: ResetPasswordCommand): Promise<void> {
    const tokenHash = createHash('sha256')
      .update(command.tokenRaw)
      .digest('hex');

    const resetRecord =
      await this.passwordResetRepository.findByTokenHash(tokenHash);
    if (!resetRecord || resetRecord.isUsed || resetRecord.isExpired) {
      throw new DomainException(
        MessageHelper.get('auth', 'reset_token_invalid', command.lang),
      );
    }

    const user = await this.userRepository.findById(resetRecord.userId);
    if (!user || !user.isActive || user.isDeleted) {
      throw new DomainException(
        MessageHelper.get('auth', 'user_inactive', command.lang),
      );
    }

    const newHash = await bcrypt.hash(command.newPasswordRaw, 10);
    user.updatePassword(newHash);
    resetRecord.markAsUsed();

    await this.userRepository.update(user);
    await this.passwordResetRepository.update(resetRecord);
  }
}
