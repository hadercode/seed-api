import { Module, Global } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';

// Domain Contracts
import { AUDIT_LOG_REPOSITORY } from './domain/repositories/audit-log.repository.contract';

// TypeORM Entities
import { IpAccessControlOrmEntity } from './infrastructure/persistence/entities/ip-access-control.orm-entity';

// Security Services & Guards
import { IpSecurityService } from './infrastructure/security/services/ip-security.service';
import { IpFilterGuard } from './infrastructure/security/guards/ip-filter.guard';

// Persistence Adaptors
import { InMemoryAuditLogRepository } from './infrastructure/persistence/in-memory-audit-log.repository';

// Use Cases - Audit
import { RecordAuditLogUseCase } from './application/audit/record-audit-log.use-case';

// Infrastructure Services & Guards
import { JwtAsymmetricService } from './infrastructure/auth/jwt/jwt-asymmetric.service';
import { JwtAuthGuard } from './infrastructure/auth/guards/jwt-auth.guard';
import { RbacGuard } from './infrastructure/auth/guards/rbac.guard';
import { AuditInterceptor } from './infrastructure/audit/interceptors/audit.interceptor';
import { JSendResponseInterceptor } from './infrastructure/http/interceptors/jsend-response.interceptor';
import { GlobalExceptionFilter } from './infrastructure/http/filters/global-exception.filter';

@Global()
@Module({
  imports: [
    ConfigModule,
    TypeOrmModule.forFeature([IpAccessControlOrmEntity]),
  ],
  controllers: [],
  providers: [
    // Repositories
    { provide: AUDIT_LOG_REPOSITORY, useClass: InMemoryAuditLogRepository },

    // Infrastructure Services & Guards
    JwtAsymmetricService,
    JwtAuthGuard,
    RbacGuard,
    IpSecurityService,
    IpFilterGuard,

    // Audit Use Case
    {
      provide: RecordAuditLogUseCase,
      useFactory: (auditRepo) => new RecordAuditLogUseCase(auditRepo),
      inject: [AUDIT_LOG_REPOSITORY],
    },

    // Interceptors & Filters
    AuditInterceptor,
    JSendResponseInterceptor,
    GlobalExceptionFilter,
  ],
  exports: [
    AUDIT_LOG_REPOSITORY,
    JwtAsymmetricService,
    JwtAuthGuard,
    RbacGuard,
    IpSecurityService,
    IpFilterGuard,
    RecordAuditLogUseCase,
    AuditInterceptor,
    JSendResponseInterceptor,
    GlobalExceptionFilter,
  ],
})
export class CoreModule {}
