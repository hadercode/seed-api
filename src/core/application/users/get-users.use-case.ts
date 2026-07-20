import { User } from '../../domain/entities/user.entity';
import {
  IUserRepository,
  FindUsersOptions,
  PaginatedResult,
} from '../../domain/repositories/user.repository.contract';

export class GetUsersUseCase {
  constructor(private readonly userRepo: IUserRepository) {}

  async execute(options: FindUsersOptions): Promise<PaginatedResult<User>> {
    return this.userRepo.findAll(options);
  }
}
