import { NotFoundException } from '@nestjs/common';
import { IUserRepository } from '../../domain/repositories/user.repository.contract';

export class DeleteUserUseCase {
  constructor(private readonly userRepo: IUserRepository) {}

  async execute(id: string): Promise<{ message: string }> {
    const user = await this.userRepo.findById(id);
    if (!user) {
      throw new NotFoundException('Usuario no encontrado.');
    }

    await this.userRepo.softDelete(id);
    return { message: 'Usuario eliminado exitosamente.' };
  }
}
