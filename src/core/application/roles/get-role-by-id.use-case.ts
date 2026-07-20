import { NotFoundException } from '@nestjs/common';
import { Role } from '../../domain/entities/role.entity';
import { IRoleRepository } from '../../domain/repositories/role.repository.contract';

export interface GetRoleByIdResult {
  role: Role;
  usersCount: number;
}

export class GetRoleByIdUseCase {
  constructor(private readonly roleRepo: IRoleRepository) {}

  async execute(id: string): Promise<GetRoleByIdResult> {
    const role = await this.roleRepo.findById(id);
    if (!role) {
      throw new NotFoundException('El rol solicitado no fue encontrado.');
    }

    const usersCount = await this.roleRepo.getUserCountByRoleId(id);

    return {
      role,
      usersCount,
    };
  }
}
