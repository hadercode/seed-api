import { IpSecurityService } from './ip-security.service';
import { Repository } from 'typeorm';
import { ConfigService } from '@nestjs/config';
import {
  IpAccessControlOrmEntity,
  IpRuleType,
} from '../../persistence/entities/ip-access-control.orm-entity';

describe('IpSecurityService', () => {
  let service: IpSecurityService;
  let repository: jest.Mocked<Repository<IpAccessControlOrmEntity>>;
  let configService: jest.Mocked<ConfigService>;

  beforeEach(() => {
    repository = {
      find: jest.fn(),
      findOne: jest.fn(),
      create: jest.fn(),
      save: jest.fn(),
    } as any;

    configService = {
      get: jest.fn((key: string) => {
        if (key === 'IP_BLACKLIST') return '192.168.1.50, 10.0.0.99';
        if (key === 'IP_WHITELIST') return '';
        return null;
      }),
    } as any;

    service = new IpSecurityService(repository, configService);
  });

  it('debe cargar correctamente las IPs de blacklist desde el env y desde PostgreSQL en onModuleInit', async () => {
    const dbRule = new IpAccessControlOrmEntity();
    dbRule.ipAddress = '172.16.0.1';
    dbRule.type = IpRuleType.BLACKLIST;
    dbRule.isActive = true;
    dbRule.expiresAt = null;

    repository.find.mockResolvedValue([dbRule]);

    await service.onModuleInit();

    expect(service.isIpBlocked('192.168.1.50')).toBe(true);
    expect(service.isIpBlocked('10.0.0.99')).toBe(true);
    expect(service.isIpBlocked('172.16.0.1')).toBe(true);
    expect(service.isIpBlocked('200.200.200.200')).toBe(false);
  });

  it('debe bloquear una IP no permitida cuando existe una lista blanca activa', async () => {
    configService.get.mockImplementation((key: string) => {
      if (key === 'IP_WHITELIST') return '192.168.1.10';
      return '';
    });

    repository.find.mockResolvedValue([]);

    await service.refreshCache();

    expect(service.isIpBlocked('192.168.1.10')).toBe(false);
    expect(service.isIpBlocked('192.168.1.20')).toBe(true); // No está en la Whitelist
  });

  it('debe agregar una IP a la blacklist en memoria y persistirla en PostgreSQL mediante blockIp', async () => {
    repository.find.mockResolvedValue([]);
    await service.refreshCache();

    repository.findOne.mockResolvedValue(null);
    repository.create.mockImplementation(
      (dto) => dto as IpAccessControlOrmEntity,
    );
    repository.save.mockResolvedValue({} as IpAccessControlOrmEntity);

    await service.blockIp('203.0.113.5', 'Attacker behavior', 30);

    expect(service.isIpBlocked('203.0.113.5')).toBe(true);
    expect(repository.save).toHaveBeenCalledTimes(1);
    expect(repository.create).toHaveBeenCalledWith(
      expect.objectContaining({
        ipAddress: '203.0.113.5',
        type: IpRuleType.BLACKLIST,
        reason: 'Attacker behavior',
        isActive: true,
      }),
    );
  });
});
