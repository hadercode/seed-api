import { NotFoundException } from '@nestjs/common';
import { Role } from '../../domain/entities/role.entity';
import { IRoleRepository } from '../../domain/repositories/role.repository.contract';

export interface UpdateRoleDtoInput {
  id: string;
  name: string;
  description?: string | null;
}

export class UpdateRoleUseCase {
  constructor(private readonly roleRepo: IRoleRepository) {}

  async execute(
    input: UpdateRoleDtoInput,
  ): Promise<{ role: Role; usersCount: number }> {
    const role = await this.roleRepo.findById(input.id);
    if (!role) {
      throw new NotFoundException('El rol solicitado no fue encontrado.');
    }

    role.updateDetails(input.name.trim(), input.description);

    const updatedRole = await this.roleRepo.update(role);
    const usersCount = await this.roleRepo.getUserCountByRoleId(input.id);

    return {
      role: updatedRole,
      usersCount,
    };
  }
}
