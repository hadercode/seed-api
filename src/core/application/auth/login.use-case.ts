import { IUserRepository } from '../../domain/repositories/user.repository.contract';
import { UnauthorizedDomainException } from '../../domain/exceptions/domain.exception';
import * as bcrypt from 'bcrypt';

export interface LoginCommand {
  email: string;
  passwordRaw: string;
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
      throw new UnauthorizedDomainException('Credenciales inválidas o cuenta inactiva');
    }

    const isValidPassword = await bcrypt.compare(command.passwordRaw, user.passwordHash);
    if (!isValidPassword) {
      throw new UnauthorizedDomainException('Credenciales inválidas o cuenta inactiva');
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
