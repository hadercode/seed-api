import { BadRequestException } from '@nestjs/common';
import * as crypto from 'crypto';
import * as bcrypt from 'bcrypt';
import { User } from '../../domain/entities/user.entity';
import { Role } from '../../domain/entities/role.entity';
import { PasswordReset } from '../../domain/entities/password-reset.entity';
import { IUserRepository } from '../../domain/repositories/user.repository.contract';
import { IRbacRepository } from '../../domain/repositories/rbac.repository.contract';
import { IPasswordResetRepository } from '../../domain/repositories/password-reset.repository.contract';

export interface CreateUserDtoInput {
  email: string;
  firstName: string;
  lastName: string;
  roleIds?: string[];
  createdById?: string;
}

export interface CreateUserResult {
  user: User;
  rawActivationToken: string;
  expiresAt: Date;
}

export class CreateUserUseCase {
  constructor(
    private readonly userRepo: IUserRepository,
    private readonly rbacRepo: IRbacRepository,
    private readonly resetRepo: IPasswordResetRepository,
  ) {}

  async execute(input: CreateUserDtoInput): Promise<CreateUserResult> {
    const existingUser = await this.userRepo.findByEmail(input.email);
    if (existingUser) {
      throw new BadRequestException(
        'El correo electrónico ya se encuentra registrado.',
      );
    }

    let roles: Role[] = [];
    if (input.roleIds && input.roleIds.length > 0) {
      roles = await this.rbacRepo.findRolesByIds(input.roleIds);
      if (roles.length !== input.roleIds.length) {
        throw new BadRequestException(
          'Uno o más roles especificados no existen.',
        );
      }
    }

    // Temporary random password hash for inactive account
    const dummyPassword = crypto.randomBytes(16).toString('hex');
    const passwordHash = await bcrypt.hash(dummyPassword, 10);
    const userId = crypto.randomUUID();

    const user = new User({
      id: userId,
      email: input.email.toLowerCase(),
      passwordHash,
      firstName: input.firstName,
      lastName: input.lastName,
      isActive: false,
      isSuperAdmin: false,
      createdById: input.createdById ?? null,
      roles,
    });

    await this.userRepo.save(user);

    // Generate 48h activation token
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
