import { AuditInterceptor } from './audit.interceptor';
import { InMemoryAuditLogRepository } from '../../persistence/in-memory-audit-log.repository';
import { of } from 'rxjs';
import { ExecutionContext, CallHandler } from '@nestjs/common';

describe('AuditInterceptor', () => {
  let interceptor: AuditInterceptor;
  let auditRepository: InMemoryAuditLogRepository;

  beforeEach(() => {
    auditRepository = new InMemoryAuditLogRepository();
    interceptor = new AuditInterceptor(auditRepository);
  });

  it('debe omitir la auditoría para peticiones GET', (done) => {
    const mockContext = {
      getType: () => 'http',
      switchToHttp: () => ({
        getRequest: () => ({
          method: 'GET',
          url: '/api/v1/users',
        }),
      }),
    } as unknown as ExecutionContext;

    const mockNext: CallHandler = {
      handle: () => of({ data: [] }),
    };

    interceptor.intercept(mockContext, mockNext).then((obs) => {
      obs.subscribe({
        next: () => {
          const logs = auditRepository.getAllLogs();
          expect(logs.length).toBe(0);
          done();
        },
      });
    });
  });

  it('debe registrar auditoría en POST y sanitizar la contraseña', (done) => {
    const mockContext = {
      getType: () => 'http',
      switchToHttp: () => ({
        getRequest: () => ({
          method: 'POST',
          url: '/api/v1/users',
          body: {
            email: 'new@example.com',
            password: 'SecretPassword123!',
          },
          user: { sub: 'admin-123' },
          ip: '127.0.0.1',
          headers: { 'user-agent': 'JestTest' },
        }),
      }),
    } as unknown as ExecutionContext;

    const mockNext: CallHandler = {
      handle: () => of({ id: 'new-user-id', email: 'new@example.com' }),
    };

    interceptor.intercept(mockContext, mockNext).then((obs) => {
      obs.subscribe({
        next: () => {
          setTimeout(() => {
            const logs = auditRepository.getAllLogs();
            expect(logs.length).toBe(1);
            expect(logs[0].action).toBe('CREATE');
            expect(logs[0].payload).not.toHaveProperty('password');
            expect(logs[0].payload?.email).toBe('new@example.com');
            expect(logs[0].userId).toBe('admin-123');
            done();
          }, 50);
        },
      });
    });
  });
});
