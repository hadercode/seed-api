import {
  CanActivate,
  ExecutionContext,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { Request } from 'express';
import { IS_PUBLIC_KEY } from '../decorators/public.decorator';
import { JwtAsymmetricService } from '../jwt/jwt-asymmetric.service';
import { MessageHelper } from '../../http/helpers/i18n-message.helper';

@Injectable()
export class JwtAuthGuard implements CanActivate {
  constructor(
    private readonly jwtService: JwtAsymmetricService,
    private readonly reflector: Reflector,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const isPublic = this.reflector.getAllAndOverride<boolean>(IS_PUBLIC_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);

    if (isPublic) {
      return true;
    }

    const request = context.switchToHttp().getRequest<Request>();
    const lang = (request.headers['x-lang'] ||
      request.headers['accept-language']) as string;
    const token = this.extractTokenFromHeader(request);

    if (!token) {
      throw new UnauthorizedException(
        MessageHelper.get('auth', 'token_not_found', lang),
      );
    }

    try {
      const payload = this.jwtService.verifyToken(token, lang);
      (request as any).user = payload;
    } catch (error) {
      throw new UnauthorizedException(
        MessageHelper.get('auth', 'token_invalid', lang),
      );
    }

    return true;
  }

  private extractTokenFromHeader(request: Request): string | undefined {
    const [type, token] = request.headers.authorization?.split(' ') ?? [];
    return type === 'Bearer' ? token : undefined;
  }
}
