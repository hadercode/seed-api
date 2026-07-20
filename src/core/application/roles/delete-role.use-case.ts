import { NotFoundException, ConflictException } from '@nestjs/common';
import { IRoleRepository } from '../../domain/repositories/role.repository.contract';

export class DeleteRoleUseCase {
  constructor(private readonly roleRepo: IRoleRepository) {}

  async execute(id: string): Promise<void> {
    const role = await this.roleRepo.findById(id);
    if (!role) {
      throw new NotFoundException('El rol solicitado no fue encontrado.');
    }

    const usersCount = await this.roleRepo.getUserCountByRoleId(id);
    if (usersCount > 0) {
      throw new ConflictException(
        `No se puede eliminar el rol porque está asignado a ${usersCount} usuario(s). Desasigne el rol de los usuarios antes de eliminarlo.`,
      );
    }

    await this.roleRepo.delete(id);
  }
}
