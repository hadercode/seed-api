import { ConfigService } from '@nestjs/config';
import { JwtAsymmetricService, JwtPayload } from './jwt-asymmetric.service';

describe('JwtAsymmetricService', () => {
  let service: JwtAsymmetricService;
  let configService: ConfigService;

  beforeEach(() => {
    configService = new ConfigService();
    jest.spyOn(configService, 'get').mockImplementation((key: string) => {
      if (key === 'NODE_ENV') return 'development';
      return null;
    });

    service = new JwtAsymmetricService(configService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  it('should sign and verify access token with roles and permissions', () => {
    const payload: Omit<JwtPayload, 'type'> = {
      sub: 'user-uuid-123',
      email: 'test@company.com',
      isSuperAdmin: false,
      roles: ['ADMIN'],
      permissions: ['users:read', 'users:write'],
    };

    const token = service.signAccessToken(payload);
    expect(token).toBeDefined();

    const decoded = service.verifyToken(token);
    expect(decoded.sub).toBe(payload.sub);
    expect(decoded.email).toBe(payload.email);
    expect(decoded.roles).toEqual(['ADMIN']);
    expect(decoded.permissions).toEqual(['users:read', 'users:write']);
    expect(decoded.type).toBe('access');
  });

  it('should throw error in production mode if JWT_PUBLIC_KEY is missing', () => {
    const prodConfigService = new ConfigService();
    jest.spyOn(prodConfigService, 'get').mockImplementation((key: string) => {
      if (key === 'NODE_ENV') return 'production';
      return null;
    });

    expect(() => new JwtAsymmetricService(prodConfigService)).toThrow(
      'Missing JWT_PUBLIC_KEY in production environment for RS256 token verification.',
    );
  });

  it('should allow running in pure Resource Server mode with only JWT_PUBLIC_KEY', () => {
    const mockPublicKey =
      '-----BEGIN PUBLIC KEY-----\nMIIBIjANBgkqhkiG9w0BAQEFAAOCAQ8AMIIBCgKCAQEA4iiAcU/uz0KhDPUTQ+5v\n-----END PUBLIC KEY-----';
    const consumerConfigService = new ConfigService();
    jest
      .spyOn(consumerConfigService, 'get')
      .mockImplementation((key: string) => {
        if (key === 'JWT_PUBLIC_KEY') return mockPublicKey;
        if (key === 'NODE_ENV') return 'production';
        return null;
      });

    const consumerService = new JwtAsymmetricService(consumerConfigService);
    expect(consumerService).toBeDefined();

    expect(() =>
      consumerService.signAccessToken({
        sub: '123',
        email: 'test@test.com',
        isSuperAdmin: false,
      }),
    ).toThrow(
      'Token signing is disabled in Resource Server mode. Tokens must be issued by the central Identity Server.',
    );
  });
});
