import {
  Injectable,
  CanActivate,
  ExecutionContext,
  ForbiddenException,
  Logger,
} from '@nestjs/common';
import { Request } from 'express';
import { IpSecurityService } from '../services/ip-security.service';

@Injectable()
export class IpFilterGuard implements CanActivate {
  private readonly logger = new Logger(IpFilterGuard.name);

  constructor(private readonly ipSecurityService: IpSecurityService) {}

  canActivate(context: ExecutionContext): boolean {
    const request = context.switchToHttp().getRequest<Request>();
    const clientIp = this.extractClientIp(request);

    if (this.ipSecurityService.isIpBlocked(clientIp)) {
      this.logger.warn(
        `[IpFilterGuard] Petición RECHAZADA desde IP bloqueada: ${clientIp} a la ruta [${request.method}] ${request.url}`,
      );
      throw new ForbiddenException(
        'Acceso denegado: Tu dirección IP está restringida por las políticas de seguridad de la API.',
      );
    }

    return true;
  }

  private extractClientIp(request: Request): string {
    const xForwardedFor = request.headers['x-forwarded-for'];
    if (xForwardedFor) {
      const ips = Array.isArray(xForwardedFor)
        ? xForwardedFor[0]
        : xForwardedFor.split(',')[0];
      return ips.trim();
    }

    const xRealIp = request.headers['x-real-ip'];
    if (xRealIp && typeof xRealIp === 'string') {
      return xRealIp.trim();
    }

    return request.ip || request.socket.remoteAddress || '127.0.0.1';
  }
}
