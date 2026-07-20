import { IUserRepository } from '../../domain/repositories/user.repository.contract';
import { IPasswordResetRepository } from '../../domain/repositories/password-reset.repository.contract';
import { PasswordReset } from '../../domain/entities/password-reset.entity';
import { MessageHelper } from '../../infrastructure/http/helpers/i18n-message.helper';
import { randomUUID, createHash } from 'crypto';

export interface RequestPasswordResetCommand {
  email: string;
  lang?: string;
}

export class RequestPasswordResetUseCase {
  constructor(
    private readonly userRepository: IUserRepository,
    private readonly passwordResetRepository: IPasswordResetRepository,
  ) {}

  async execute(
    command: RequestPasswordResetCommand,
  ): Promise<{ token: string | null; message: string }> {
    const user = await this.userRepository.findByEmail(command.email);
    const genericMessage = MessageHelper.get(
      'auth',
      'forgot_password_sent',
      command.lang,
    );

    if (!user || !user.isActive || user.isDeleted) {
      return { token: null, message: genericMessage };
    }

    const rawToken = randomUUID();
    const tokenHash = createHash('sha256').update(rawToken).digest('hex');

    const expiresAt = new Date(Date.now() + 60 * 60 * 1000);

    const resetRecord = new PasswordReset({
      id: randomUUID(),
      userId: user.id,
      tokenHash,
      expiresAt,
    });

    await this.passwordResetRepository.save(resetRecord);

    return {
      token: rawToken,
      message: genericMessage,
    };
  }
}
