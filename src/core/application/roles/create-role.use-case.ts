import { ConflictException } from '@nestjs/common';
import * as crypto from 'crypto';
import { Role } from '../../domain/entities/role.entity';
import { IRoleRepository } from '../../domain/repositories/role.repository.contract';

export interface CreateRoleDtoInput {
  code: string;
  name: string;
  description?: string | null;
  createdById?: string | null;
}

export class CreateRoleUseCase {
  constructor(private readonly roleRepo: IRoleRepository) {}

  async execute(input: CreateRoleDtoInput): Promise<Role> {
    const formattedCode = input.code.trim().toUpperCase();

    const existing = await this.roleRepo.findByCode(formattedCode);
    if (existing) {
      throw new ConflictException(
        `El código de rol '${formattedCode}' ya se encuentra registrado.`,
      );
    }

    const role = new Role({
      id: crypto.randomUUID(),
      code: formattedCode,
      name: input.name.trim(),
      description: input.description ? input.description.trim() : null,
      isActive: true,
      createdById: input.createdById ?? null,
    });

    return this.roleRepo.create(role);
  }
}
