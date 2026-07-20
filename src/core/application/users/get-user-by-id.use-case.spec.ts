import { GetUserByIdUseCase } from './get-user-by-id.use-case';
import { InMemoryUserRepository } from '../../infrastructure/persistence/in-memory-user.repository';
import { User } from '../../domain/entities/user.entity';
import { NotFoundException } from '@nestjs/common';

describe('GetUserByIdUseCase', () => {
  let useCase: GetUserByIdUseCase;
  let userRepo: InMemoryUserRepository;

  beforeEach(() => {
    userRepo = new InMemoryUserRepository();
    useCase = new GetUserByIdUseCase(userRepo);
  });

  it('debe retornar el usuario correspondiente si existe', async () => {
    const user = new User({
      id: 'usr-123',
      email: 'found@example.com',
      firstName: 'Found',
      lastName: 'User',
      passwordHash: 'hash',
      isActive: true,
    });
    await userRepo.save(user);

    const result = await useCase.execute('usr-123');

    expect(result.id).toBe('usr-123');
    expect(result.email).toBe('found@example.com');
  });

  it('debe lanzar NotFoundException si el usuario no existe', async () => {
    await expect(useCase.execute('usr-404')).rejects.toThrow(NotFoundException);
  });
});
