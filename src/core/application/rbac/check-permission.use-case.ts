import { IRbacRepository } from '../../domain/repositories/rbac.repository.contract';

export class CheckPermissionUseCase {
  constructor(private readonly rbacRepository: IRbacRepository) {}

  async execute(
    userId: string,
    isSuperAdmin: boolean,
    requiredPermissions: string[],
  ): Promise<boolean> {
    if (isSuperAdmin) {
      return true;
    }

    if (!requiredPermissions || requiredPermissions.length === 0) {
      return true;
    }

    return this.rbacRepository.userHasPermissions(userId, requiredPermissions);
  }
}
