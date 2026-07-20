import { NotFoundException } from '@nestjs/common';
import { Role } from '../../domain/entities/role.entity';
import { IRoleRepository } from '../../domain/repositories/role.repository.contract';

export interface ToggleRoleStatusInput {
  id: string;
  isActive: boolean;
}

export class ToggleRoleStatusUseCase {
  constructor(private readonly roleRepo: IRoleRepository) {}

  async execute(input: ToggleRoleStatusInput): Promise<Role> {
    const role = await this.roleRepo.findById(input.id);
    if (!role) {
      throw new NotFoundException('El rol solicitado no fue encontrado.');
    }

    role.setActiveStatus(input.isActive);

    return this.roleRepo.update(role);
  }
}
