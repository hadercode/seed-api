import { Module, Global } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';

// Domain Contracts
import { USER_REPOSITORY } from './domain/repositories/user.repository.contract';
import { RBAC_REPOSITORY } from './domain/repositories/rbac.repository.contract';
import { AUDIT_LOG_REPOSITORY } from './domain/repositories/audit-log.repository.contract';
import { PASSWORD_RESET_REPOSITORY } from './domain/repositories/password-reset.repository.contract';

// Persistence Adaptors
import { InMemoryUserRepository } from './infrastructure/persistence/in-memory-user.repository';
import { InMemoryRbacRepository } from './infrastructure/persistence/in-memory-rbac.repository';
import { InMemoryAuditLogRepository } from './infrastructure/persistence/in-memory-audit-log.repository';
import { InMemoryPasswordResetRepository } from './infrastructure/persistence/in-memory-password-reset.repository';

// Use Cases
import { LoginUseCase } from './application/auth/login.use-case';
import { RequestPasswordResetUseCase } from './application/auth/request-password-reset.use-case';
import { ResetPasswordUseCase } from './application/auth/reset-password.use-case';
import { CheckPermissionUseCase } from './application/rbac/check-permission.use-case';
import { RecordAuditLogUseCase } from './application/audit/record-audit-log.use-case';

// Infrastructure Services & Guards
import { JwtAsymmetricService } from './infrastructure/auth/jwt/jwt-asymmetric.service';
import { JwtAuthGuard } from './infrastructure/auth/guards/jwt-auth.guard';
import { RbacGuard } from './infrastructure/auth/guards/rbac.guard';
import { AuditInterceptor } from './infrastructure/audit/interceptors/audit.interceptor';
import { JSendResponseInterceptor } from './infrastructure/http/interceptors/jsend-response.interceptor';
import { GlobalExceptionFilter } from './infrastructure/http/filters/global-exception.filter';

// Presentation
import { AuthController } from './presentation/controllers/auth.controller';

@Global()
@Module({
  imports: [ConfigModule],
  controllers: [AuthController],
  providers: [
    // Repositories
    { provide: USER_REPOSITORY, useClass: InMemoryUserRepository },
    { provide: RBAC_REPOSITORY, useClass: InMemoryRbacRepository },
    { provide: AUDIT_LOG_REPOSITORY, useClass: InMemoryAuditLogRepository },
    { provide: PASSWORD_RESET_REPOSITORY, useClass: InMemoryPasswordResetRepository },

    // Infrastructure Services
    JwtAsymmetricService,
    JwtAuthGuard,

    // Use Cases Factory Providers
    {
      provide: LoginUseCase,
      useFactory: (repo) => new LoginUseCase(repo),
      inject: [USER_REPOSITORY],
    },
    {
      provide: RequestPasswordResetUseCase,
      useFactory: (userRepo, resetRepo) => new RequestPasswordResetUseCase(userRepo, resetRepo),
      inject: [USER_REPOSITORY, PASSWORD_RESET_REPOSITORY],
    },
    {
      provide: ResetPasswordUseCase,
      useFactory: (userRepo, resetRepo) => new ResetPasswordUseCase(userRepo, resetRepo),
      inject: [USER_REPOSITORY, PASSWORD_RESET_REPOSITORY],
    },
    {
      provide: CheckPermissionUseCase,
      useFactory: (rbacRepo) => new CheckPermissionUseCase(rbacRepo),
      inject: [RBAC_REPOSITORY],
    },
    {
      provide: RecordAuditLogUseCase,
      useFactory: (auditRepo) => new RecordAuditLogUseCase(auditRepo),
      inject: [AUDIT_LOG_REPOSITORY],
    },

    // Guards & Interceptors
    RbacGuard,
    AuditInterceptor,
    JSendResponseInterceptor,
    GlobalExceptionFilter,
  ],
  exports: [
    USER_REPOSITORY,
    RBAC_REPOSITORY,
    AUDIT_LOG_REPOSITORY,
    PASSWORD_RESET_REPOSITORY,
    JwtAsymmetricService,
    JwtAuthGuard,
    RbacGuard,
    AuditInterceptor,
    JSendResponseInterceptor,
    GlobalExceptionFilter,
    CheckPermissionUseCase,
    RecordAuditLogUseCase,
  ],
})
export class CoreModule {}
