import { NotFoundException, BadRequestException } from '@nestjs/common';
import { User } from '../../domain/entities/user.entity';
import { Role } from '../../domain/entities/role.entity';
import { IUserRepository } from '../../domain/repositories/user.repository.contract';
import { IRbacRepository } from '../../domain/repositories/rbac.repository.contract';

export interface UpdateUserDtoInput {
  id: string;
  firstName?: string;
  lastName?: string;
  roleIds?: string[];
  isActive?: boolean;
}

export class UpdateUserUseCase {
  constructor(
    private readonly userRepo: IUserRepository,
    private readonly rbacRepo: IRbacRepository,
  ) {}

  async execute(input: UpdateUserDtoInput): Promise<User> {
    const user = await this.userRepo.findById(input.id);
    if (!user) {
      throw new NotFoundException('Usuario no encontrado.');
    }

    const firstName = input.firstName ?? user.firstName;
    const lastName = input.lastName ?? user.lastName;

    let roles: Role[] | undefined = undefined;
    if (input.roleIds !== undefined) {
      if (input.roleIds.length > 0) {
        roles = await this.rbacRepo.findRolesByIds(input.roleIds);
        if (roles.length !== input.roleIds.length) {
          throw new BadRequestException(
            'Uno o más roles especificados no existen.',
          );
        }
      } else {
        roles = [];
      }
    }

    user.updateDetails(firstName, lastName, roles);

    if (input.isActive !== undefined) {
      if (input.isActive) {
        user.activate();
      } else {
        user.deactivate();
      }
    }

    await this.userRepo.update(user);
    return user;
  }
}
