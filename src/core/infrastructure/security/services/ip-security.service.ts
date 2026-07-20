import { Injectable, OnModuleInit, Logger } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { ConfigService } from '@nestjs/config';
import {
  IpAccessControlOrmEntity,
  IpRuleType,
} from '../../persistence/entities/ip-access-control.orm-entity';

@Injectable()
export class IpSecurityService implements OnModuleInit {
  private readonly logger = new Logger(IpSecurityService.name);

  // In-memory caching for ultra-fast O(1) request evaluation
  private readonly blacklistedIps = new Map<string, Date | null>();
  private readonly whitelistedIps = new Set<string>();

  constructor(
    @InjectRepository(IpAccessControlOrmEntity)
    private readonly ipAccessRepo: Repository<IpAccessControlOrmEntity>,
    private readonly configService: ConfigService,
  ) {}

  async onModuleInit(): Promise<void> {
    await this.refreshCache();
  }

  /**
   * Recarga las reglas activas de la BD PostgreSQL y fusiona con variables de entorno
   */
  async refreshCache(): Promise<void> {
    this.blacklistedIps.clear();
    this.whitelistedIps.clear();

    // 1. Carga reglas de variables de entorno estáticas (.env)
    const envBlacklist = this.configService.get<string>('IP_BLACKLIST', '');
    if (envBlacklist) {
      envBlacklist
        .split(',')
        .map((ip) => ip.trim())
        .filter(Boolean)
        .forEach((ip) => this.blacklistedIps.set(ip, null));
    }

    const envWhitelist = this.configService.get<string>('IP_WHITELIST', '');
    if (envWhitelist) {
      envWhitelist
        .split(',')
        .map((ip) => ip.trim())
        .filter(Boolean)
        .forEach((ip) => this.whitelistedIps.add(ip));
    }

    // 2. Carga reglas activas desde la Base de Datos PostgreSQL
    try {
      const activeRules = await this.ipAccessRepo.find({
        where: { isActive: true },
      });

      const now = new Date();
      for (const rule of activeRules) {
        if (rule.expiresAt && rule.expiresAt <= now) {
          // Expirada
          continue;
        }

        if (rule.type === IpRuleType.BLACKLIST) {
          this.blacklistedIps.set(rule.ipAddress, rule.expiresAt);
        } else if (rule.type === IpRuleType.WHITELIST) {
          this.whitelistedIps.add(rule.ipAddress);
        }
      }

      this.logger.log(
        `[IpSecurityService] Caché de seguridad cargada: ${this.blacklistedIps.size} Blacklisted IPs, ${this.whitelistedIps.size} Whitelisted IPs.`,
      );
    } catch (error) {
      this.logger.error(
        '[IpSecurityService] Error al cargar reglas de IP desde PostgreSQL:',
        error,
      );
    }
  }

  /**
   * Verifica en O(1) si la IP entrante está bloqueada
   */
  isIpBlocked(clientIp: string): boolean {
    if (!clientIp) return false;

    // Normalizar IPv6-mapped IPv4 addresses (ej: ::ffff:127.0.0.1 -> 127.0.0.1)
    const cleanIp = clientIp.replace(/^::ffff:/, '');

    // Si existe Whitelist activa, solo las IPs en Whitelist están permitidas
    if (this.whitelistedIps.size > 0 && !this.whitelistedIps.has(cleanIp)) {
      return true;
    }

    // Si la IP está en la Blacklist
    if (this.blacklistedIps.has(cleanIp)) {
      const expiresAt = this.blacklistedIps.get(cleanIp);
      if (expiresAt && expiresAt <= new Date()) {
        // Bloqueo temporal expirado
        this.blacklistedIps.delete(cleanIp);
        return false;
      }
      return true;
    }

    return false;
  }

  /**
   * Agrega dinámicamente una IP a la Blacklist y la persiste en PostgreSQL
   */
  async blockIp(
    clientIp: string,
    reason: string = 'Auto-bloqueo por comportamiento sospechoso',
    durationMinutes?: number,
  ): Promise<void> {
    if (!clientIp) return;
    const cleanIp = clientIp.replace(/^::ffff:/, '');

    const expiresAt = durationMinutes
      ? new Date(Date.now() + durationMinutes * 60 * 1000)
      : null;

    // Actualiza caché en memoria de inmediato
    this.blacklistedIps.set(cleanIp, expiresAt);

    // Persiste en PostgreSQL
    try {
      let rule = await this.ipAccessRepo.findOne({
        where: { ipAddress: cleanIp, type: IpRuleType.BLACKLIST },
      });

      if (rule) {
        rule.isActive = true;
        rule.reason = reason;
        rule.expiresAt = expiresAt;
      } else {
        rule = this.ipAccessRepo.create({
          ipAddress: cleanIp,
          type: IpRuleType.BLACKLIST,
          reason,
          isActive: true,
          expiresAt,
        });
      }

      await this.ipAccessRepo.save(rule);
      this.logger.warn(
        `[IpSecurityService] IP ${cleanIp} ha sido AGREGADA A LA BLACKLIST en BD. Razón: "${reason}". Expiración: ${expiresAt ? expiresAt.toISOString() : 'Permanente'}`,
      );
    } catch (error) {
      this.logger.error(
        `[IpSecurityService] Error al guardar IP bloqueada ${cleanIp} en BD:`,
        error,
      );
    }
  }
}
