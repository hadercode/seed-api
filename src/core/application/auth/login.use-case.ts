import { IUserRepository } from '../../domain/repositories/user.repository.contract';
import { UnauthorizedDomainException } from '../../domain/exceptions/domain.exception';
import { MessageHelper } from '../../infrastructure/http/helpers/i18n-message.helper';
import * as bcrypt from 'bcrypt';

export interface LoginCommand {
  email: string;
  passwordRaw: string;
  lang?: string;
}

export interface LoginResult {
  userId: string;
  email: string;
  firstName: string;
  lastName: string;
  isSuperAdmin: boolean;
}

export class LoginUseCase {
  constructor(private readonly userRepository: IUserRepository) {}

  async execute(command: LoginCommand): Promise<LoginResult> {
    const user = await this.userRepository.findByEmail(command.email);
    if (!user || !user.isActive || user.isDeleted) {
      throw new UnauthorizedDomainException(
        MessageHelper.get('auth', 'login_failed', command.lang),
      );
    }

    const isValidPassword = await bcrypt.compare(
      command.passwordRaw,
      user.passwordHash,
    );
    if (!isValidPassword) {
      throw new UnauthorizedDomainException(
        MessageHelper.get('auth', 'login_failed', command.lang),
      );
    }

    return {
      userId: user.id,
      email: user.email,
      firstName: user.firstName,
      lastName: user.lastName,
      isSuperAdmin: user.isSuperAdmin,
    };
  }
}
