import { DeleteUserUseCase } from './delete-user.use-case';
import { InMemoryUserRepository } from '../../infrastructure/persistence/in-memory-user.repository';
import { User } from '../../domain/entities/user.entity';
import { NotFoundException } from '@nestjs/common';

describe('DeleteUserUseCase', () => {
  let useCase: DeleteUserUseCase;
  let userRepo: InMemoryUserRepository;

  beforeEach(() => {
    userRepo = new InMemoryUserRepository();
    useCase = new DeleteUserUseCase(userRepo);
  });

  it('debe realizar eliminación lógica del usuario si existe', async () => {
    const user = new User({
      id: 'usr-delete',
      email: 'to-delete@example.com',
      firstName: 'ToDelete',
      lastName: 'User',
      passwordHash: 'hash',
      isActive: true,
    });
    await userRepo.save(user);

    const result = await useCase.execute(user.id);

    expect(result.message).toBe('Usuario eliminado exitosamente.');
    const found = await userRepo.findById(user.id);
    expect(found).toBeNull();
  });

  it('debe lanzar NotFoundException si el usuario a eliminar no existe', async () => {
    await expect(useCase.execute('usr-404')).rejects.toThrow(NotFoundException);
  });
});
