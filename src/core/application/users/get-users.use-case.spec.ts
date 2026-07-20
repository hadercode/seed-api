import { GetUsersUseCase } from './get-users.use-case';
import { InMemoryUserRepository } from '../../infrastructure/persistence/in-memory-user.repository';
import { User } from '../../domain/entities/user.entity';

describe('GetUsersUseCase', () => {
  let useCase: GetUsersUseCase;
  let userRepo: InMemoryUserRepository;

  beforeEach(() => {
    userRepo = new InMemoryUserRepository();
    useCase = new GetUsersUseCase(userRepo);
  });

  it('debe retornar lista paginada de usuarios', async () => {
    const user1 = new User({
      id: 'usr-1',
      email: 'user1@example.com',
      firstName: 'User',
      lastName: 'One',
      passwordHash: 'hash',
      isActive: true,
    });
    const user2 = new User({
      id: 'usr-2',
      email: 'user2@example.com',
      firstName: 'User',
      lastName: 'Two',
      passwordHash: 'hash',
      isActive: true,
    });

    await userRepo.save(user1);
    await userRepo.save(user2);

    const result = await useCase.execute({ page: 1, limit: 10 });

    expect(result.data).toHaveLength(2);
    expect(result.total).toBe(2);
    expect(result.page).toBe(1);
    expect(result.limit).toBe(10);
  });
});
