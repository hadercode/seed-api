import { PasswordReset } from '../entities/password-reset.entity';

export const PASSWORD_RESET_REPOSITORY = 'PASSWORD_RESET_REPOSITORY';

export interface IPasswordResetRepository {
  findByTokenHash(tokenHash: string): Promise<PasswordReset | null>;
  save(reset: PasswordReset): Promise<void>;
  update(reset: PasswordReset): Promise<void>;
  invalidatePreviousForUser(userId: string): Promise<void>;
}

