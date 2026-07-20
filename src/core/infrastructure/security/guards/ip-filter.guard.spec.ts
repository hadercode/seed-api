import { IpFilterGuard } from './ip-filter.guard';
import { IpSecurityService } from '../services/ip-security.service';
import { ExecutionContext, ForbiddenException } from '@nestjs/common';

describe('IpFilterGuard', () => {
  let guard: IpFilterGuard;
  let ipSecurityService: jest.Mocked<IpSecurityService>;

  beforeEach(() => {
    ipSecurityService = {
      isIpBlocked: jest.fn(),
    } as any;

    guard = new IpFilterGuard(ipSecurityService);
  });

  function createMockContext(
    headers: Record<string, string | string[]> = {},
    ip: string = '127.0.0.1',
  ): ExecutionContext {
    return {
      switchToHttp: () => ({
        getRequest: () => ({
          headers,
          ip,
          socket: { remoteAddress: ip },
          method: 'GET',
          url: '/api/v1/users',
        }),
      }),
    } as any;
  }

  it('debe retornar true si la IP del cliente no está bloqueada', () => {
    ipSecurityService.isIpBlocked.mockReturnValue(false);

    const context = createMockContext({}, '192.168.1.100');
    const result = guard.canActivate(context);

    expect(result).toBe(true);
    expect(ipSecurityService.isIpBlocked).toHaveBeenCalledWith('192.168.1.100');
  });

  it('debe lanzar ForbiddenException si la IP del cliente está en la blacklist', () => {
    ipSecurityService.isIpBlocked.mockReturnValue(true);

    const context = createMockContext({}, '192.168.1.99');

    expect(() => guard.canActivate(context)).toThrow(ForbiddenException);
  });

  it('debe extraer la IP correctamente desde la cabecera X-Forwarded-For', () => {
    ipSecurityService.isIpBlocked.mockReturnValue(false);

    const context = createMockContext({
      'x-forwarded-for': '203.0.113.195, 70.41.3.18',
    });
    guard.canActivate(context);

    expect(ipSecurityService.isIpBlocked).toHaveBeenCalledWith('203.0.113.195');
  });

  it('debe extraer la IP correctamente desde la cabecera X-Real-IP', () => {
    ipSecurityService.isIpBlocked.mockReturnValue(false);

    const context = createMockContext({ 'x-real-ip': '198.51.100.1' });
    guard.canActivate(context);

    expect(ipSecurityService.isIpBlocked).toHaveBeenCalledWith('198.51.100.1');
  });
});
