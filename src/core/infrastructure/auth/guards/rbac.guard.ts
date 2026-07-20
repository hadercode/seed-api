import {
  CanActivate,
  ExecutionContext,
  Injectable,
  ForbiddenException,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { IS_PUBLIC_KEY } from '../decorators/public.decorator';
import { REQUIRE_PERMISSIONS_KEY } from '../decorators/require-permissions.decorator';
import { CheckPermissionUseCase } from '../../../application/rbac/check-permission.use-case';

@Injectable()
export class RbacGuard implements CanActivate {
  constructor(
    private readonly reflector: Reflector,
    private readonly checkPermissionUseCase: CheckPermissionUseCase,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const isPublic = this.reflector.getAllAndOverride<boolean>(IS_PUBLIC_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);

    if (isPublic) {
      return true;
    }

    const requiredPermissions = this.reflector.getAllAndOverride<string[]>(
      REQUIRE_PERMISSIONS_KEY,
      [context.getHandler(), context.getClass()],
    );

    if (!requiredPermissions || requiredPermissions.length === 0) {
      return true;
    }

    const request = context.switchToHttp().getRequest();
    const userPayload = request.user;

    if (!userPayload) {
      throw new ForbiddenException('Sesión de usuario no válida');
    }

    const userId = userPayload.sub;
    const isSuperAdmin = userPayload.isSuperAdmin ?? false;

    const hasPermission = await this.checkPermissionUseCase.execute(
      userId,
      isSuperAdmin,
      requiredPermissions,
    );

    if (!hasPermission) {
      throw new ForbiddenException(
        'No posees los permisos necesarios para realizar esta operación',
      );
    }

    return true;
  }
}
