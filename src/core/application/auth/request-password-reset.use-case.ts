import { IUserRepository } from '../../domain/repositories/user.repository.contract';
import { IPasswordResetRepository } from '../../domain/repositories/password-reset.repository.contract';
import { PasswordReset } from '../../domain/entities/password-reset.entity';
import { randomUUID, createHash } from 'crypto';

export interface RequestPasswordResetCommand {
  email: string;
}

export class RequestPasswordResetUseCase {
  constructor(
    private readonly userRepository: IUserRepository,
    private readonly passwordResetRepository: IPasswordResetRepository,
  ) {}

  async execute(command: RequestPasswordResetCommand): Promise<{ token: string | null; message: string }> {
    const user = await this.userRepository.findByEmail(command.email);
    const genericMessage = 'Si el correo electrónico existe en nuestro sistema, se ha enviado un enlace de recuperación.';

    if (!user || !user.isActive || user.isDeleted) {
      return { token: null, message: genericMessage };
    }

    const rawToken = randomUUID();
    const tokenHash = createHash('sha256').update(rawToken).digest('hex');

    // Token expira en 1 hora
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
