import {
  Injectable,
  NestInterceptor,
  ExecutionContext,
  CallHandler,
  Inject,
} from '@nestjs/common';
import { Observable } from 'rxjs';
import { tap } from 'rxjs/operators';
import { randomUUID } from 'crypto';
import { AUDIT_LOG_REPOSITORY } from '../../../domain/repositories/audit-log.repository.contract';
import type { IAuditLogRepository } from '../../../domain/repositories/audit-log.repository.contract';
import {
  AuditLog,
  AuditAction,
} from '../../../domain/entities/audit-log.entity';

@Injectable()
export class AuditInterceptor implements NestInterceptor {
  constructor(
    @Inject(AUDIT_LOG_REPOSITORY)
    private readonly auditRepository: IAuditLogRepository,
  ) {}

  async intercept(
    context: ExecutionContext,
    next: CallHandler,
  ): Promise<Observable<any>> {
    if (context.getType() !== 'http') {
      return next.handle();
    }

    const ctx = context.switchToHttp();
    const request = ctx.getRequest();
    const method = request.method;

    // Omitir peticiones de lectura (GET, HEAD, OPTIONS)
    if (['GET', 'HEAD', 'OPTIONS'].includes(method)) {
      return next.handle();
    }

    const user = request.user || { sub: 'ANONYMOUS' };
    const url = request.originalUrl || request.url || 'UNKNOWN';
    const ip =
      request.ip ||
      request.headers['x-forwarded-for'] ||
      request.connection?.remoteAddress ||
      'unknown';
    const userAgent = request.headers['user-agent'] || 'unknown';

    let action: AuditAction = 'UPDATE';
    if (method === 'POST') action = 'CREATE';
    else if (method === 'DELETE') action = 'DELETE';

    const payload = request.body ? { ...request.body } : {};
    delete payload.password;
    delete payload.passwordHash;
    delete payload.token;
    delete payload.refreshToken;

    const entityName = this.resolveEntityName(url);
    const entityId =
      request.params?.id ||
      request.params?.uuid ||
      payload?.id ||
      payload?.uuid ||
      'N/A';

    // Captura previa del estado para UPDATE y DELETE
    let previousState: Record<string, any> | null = null;
    if ((action === 'UPDATE' || action === 'DELETE') && entityId !== 'N/A') {
      try {
        previousState = await this.auditRepository.getEntitySnapshot(
          entityName,
          entityId,
        );
      } catch (err) {
        previousState = null;
      }
    }

    return next.handle().pipe(
      tap({
        next: (responseData) => {
          let newState: Record<string, any> | null = null;
          if (action === 'CREATE' || action === 'UPDATE') {
            newState =
              typeof responseData === 'object'
                ? responseData
                : { result: responseData };
          }

          this.saveLog({
            userId: user.sub || 'ANONYMOUS',
            action,
            entityName,
            entityId: String(entityId),
            previousState,
            newState,
            payload,
            ipAddress: String(ip),
            userAgent: String(userAgent),
          });
        },
        error: (err) => {
          this.saveLog({
            userId: user.sub || 'ANONYMOUS',
            action,
            entityName,
            entityId: String(entityId),
            previousState,
            newState: { error: err?.message || String(err) },
            payload,
            ipAddress: String(ip),
            userAgent: String(userAgent),
          });
        },
      }),
    );
  }

  private resolveEntityName(url: string): string {
    const cleanUrl = url.split('?')[0];
    const parts = cleanUrl.split('/').filter(Boolean);
    if (parts.length >= 2 && parts[0] === 'api') {
      return parts[1];
    }
    return parts[0] || 'global';
  }

  private saveLog(logData: Omit<AuditLog, 'id' | 'createdAt'>): void {
    try {
      const log = new AuditLog({
        ...logData,
        id: randomUUID(),
        createdAt: new Date(),
      });
      this.auditRepository.save(log).catch((err) => {
        console.error('Failed saving audit log in background:', err);
      });
    } catch (e) {
      console.error('Error instantiating AuditLog:', e);
    }
  }
}
