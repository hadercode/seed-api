import {
  CanActivate,
  ExecutionContext,
  Injectable,
  ForbiddenException,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { IS_PUBLIC_KEY } from '../decorators/public.decorator';
import { REQUIRE_PERMISSIONS_KEY } from '../decorators/require-permissions.decorator';
import { MessageHelper } from '../../http/helpers/i18n-message.helper';

@Injectable()
export class RbacGuard implements CanActivate {
  constructor(private readonly reflector: Reflector) {}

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
    const lang = (request.headers['x-lang'] ||
      request.headers['accept-language']) as string;
    const userPayload = request.user;

    if (!userPayload) {
      throw new ForbiddenException(
        MessageHelper.get('rbac', 'invalid_session', lang),
      );
    }

    const isSuperAdmin = userPayload.isSuperAdmin ?? false;

    if (isSuperAdmin) {
      return true;
    }

    // Evaluación Apátrida (Stateless) usando los claims del JWT emitido por el Identity Server
    const userPermissions: string[] = Array.isArray(userPayload.permissions)
      ? userPayload.permissions
      : [];

    const hasPermission = requiredPermissions.every((perm) =>
      userPermissions.includes(perm),
    );

    if (!hasPermission) {
      throw new ForbiddenException(
        MessageHelper.get('rbac', 'forbidden', lang),
      );
    }

    return true;
  }
}
