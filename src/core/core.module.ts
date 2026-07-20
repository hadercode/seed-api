import { Module, Global } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';

// Domain Contracts
import { USER_REPOSITORY } from './domain/repositories/user.repository.contract';
import { RBAC_REPOSITORY } from './domain/repositories/rbac.repository.contract';
import { AUDIT_LOG_REPOSITORY } from './domain/repositories/audit-log.repository.contract';
import { PASSWORD_RESET_REPOSITORY } from './domain/repositories/password-reset.repository.contract';
import { ROLE_REPOSITORY } from './domain/repositories/role.repository.contract';

// TypeORM Entities
import { UserOrmEntity } from './infrastructure/persistence/entities/user.orm-entity';
import { RoleOrmEntity } from './infrastructure/persistence/entities/role.orm-entity';
import { PermissionOrmEntity } from './infrastructure/persistence/entities/permission.orm-entity';
import { UserPermissionOrmEntity } from './infrastructure/persistence/entities/user-permission.orm-entity';
import { PasswordResetOrmEntity } from './infrastructure/persistence/entities/password-reset.orm-entity';
import { IpAccessControlOrmEntity } from './infrastructure/persistence/entities/ip-access-control.orm-entity';

// Security Services & Guards
import { IpSecurityService } from './infrastructure/security/services/ip-security.service';
import { IpFilterGuard } from './infrastructure/security/guards/ip-filter.guard';

// TypeORM Adaptors
import { TypeOrmUserRepository } from './infrastructure/persistence/typeorm-user.repository';
import { TypeOrmRbacRepository } from './infrastructure/persistence/typeorm-rbac.repository';
import { TypeOrmPasswordResetRepository } from './infrastructure/persistence/typeorm-password-reset.repository';
import { TypeOrmRoleRepository } from './infrastructure/persistence/typeorm-role.repository';
import { InMemoryAuditLogRepository } from './infrastructure/persistence/in-memory-audit-log.repository';

// Use Cases - Auth & RBAC & Audit
import { LoginUseCase } from './application/auth/login.use-case';
import { RequestPasswordResetUseCase } from './application/auth/request-password-reset.use-case';
import { ResetPasswordUseCase } from './application/auth/reset-password.use-case';
import { CheckPermissionUseCase } from './application/rbac/check-permission.use-case';
import { RecordAuditLogUseCase } from './application/audit/record-audit-log.use-case';

// Use Cases - User Management
import { CreateUserUseCase } from './application/users/create-user.use-case';
import { ActivateUserUseCase } from './application/users/activate-user.use-case';
import { ResendActivationUseCase } from './application/users/resend-activation.use-case';
import { GetUsersUseCase } from './application/users/get-users.use-case';
import { GetUserByIdUseCase } from './application/users/get-user-by-id.use-case';
import { UpdateUserUseCase } from './application/users/update-user.use-case';
import { DeleteUserUseCase } from './application/users/delete-user.use-case';
import { OverrideUserPermissionsUseCase } from './application/users/override-user-permissions.use-case';

// Use Cases - Role Management
import { CreateRoleUseCase } from './application/roles/create-role.use-case';
import { GetRolesUseCase } from './application/roles/get-roles.use-case';
import { GetRoleByIdUseCase } from './application/roles/get-role-by-id.use-case';
import { UpdateRoleUseCase } from './application/roles/update-role.use-case';
import { ToggleRoleStatusUseCase } from './application/roles/toggle-role-status.use-case';
import { DeleteRoleUseCase } from './application/roles/delete-role.use-case';
import { AssignRolePermissionsUseCase } from './application/roles/assign-role-permissions.use-case';

// Use Cases - Permissions
import { GetGroupedPermissionsUseCase } from './application/permissions/get-grouped-permissions.use-case';

// Infrastructure Services & Guards
import { JwtAsymmetricService } from './infrastructure/auth/jwt/jwt-asymmetric.service';
import { JwtAuthGuard } from './infrastructure/auth/guards/jwt-auth.guard';
import { RbacGuard } from './infrastructure/auth/guards/rbac.guard';
import { AuditInterceptor } from './infrastructure/audit/interceptors/audit.interceptor';
import { JSendResponseInterceptor } from './infrastructure/http/interceptors/jsend-response.interceptor';
import { GlobalExceptionFilter } from './infrastructure/http/filters/global-exception.filter';

// Presentation Controllers
import { AuthController } from './presentation/controllers/auth.controller';
import { UsersController } from './presentation/controllers/users.controller';
import { RolesController } from './presentation/controllers/roles.controller';
import { PermissionsController } from './presentation/controllers/permissions.controller';

@Global()
@Module({
  imports: [
    ConfigModule,
    TypeOrmModule.forFeature([
      UserOrmEntity,
      RoleOrmEntity,
      PermissionOrmEntity,
      UserPermissionOrmEntity,
      PasswordResetOrmEntity,
      IpAccessControlOrmEntity,
    ]),
  ],
  controllers: [
    AuthController,
    UsersController,
    RolesController,
    PermissionsController,
  ],
  providers: [
    // Repositories
    { provide: USER_REPOSITORY, useClass: TypeOrmUserRepository },
    { provide: RBAC_REPOSITORY, useClass: TypeOrmRbacRepository },
    { provide: AUDIT_LOG_REPOSITORY, useClass: InMemoryAuditLogRepository },
    {
      provide: PASSWORD_RESET_REPOSITORY,
      useClass: TypeOrmPasswordResetRepository,
    },
    { provide: ROLE_REPOSITORY, useClass: TypeOrmRoleRepository },

    // Infrastructure Services
    JwtAsymmetricService,
    JwtAuthGuard,
    IpSecurityService,
    IpFilterGuard,

    // Use Cases Factory Providers - Auth & RBAC
    {
      provide: LoginUseCase,
      useFactory: (repo) => new LoginUseCase(repo),
      inject: [USER_REPOSITORY],
    },
    {
      provide: RequestPasswordResetUseCase,
      useFactory: (userRepo, resetRepo) =>
        new RequestPasswordResetUseCase(userRepo, resetRepo),
      inject: [USER_REPOSITORY, PASSWORD_RESET_REPOSITORY],
    },
    {
      provide: ResetPasswordUseCase,
      useFactory: (userRepo, resetRepo) =>
        new ResetPasswordUseCase(userRepo, resetRepo),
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

    // Use Cases Factory Providers - Users
    {
      provide: CreateUserUseCase,
      useFactory: (userRepo, rbacRepo, resetRepo) =>
        new CreateUserUseCase(userRepo, rbacRepo, resetRepo),
      inject: [USER_REPOSITORY, RBAC_REPOSITORY, PASSWORD_RESET_REPOSITORY],
    },
    {
      provide: ActivateUserUseCase,
      useFactory: (userRepo, resetRepo) =>
        new ActivateUserUseCase(userRepo, resetRepo),
      inject: [USER_REPOSITORY, PASSWORD_RESET_REPOSITORY],
    },
    {
      provide: ResendActivationUseCase,
      useFactory: (userRepo, resetRepo) =>
        new ResendActivationUseCase(userRepo, resetRepo),
      inject: [USER_REPOSITORY, PASSWORD_RESET_REPOSITORY],
    },
    {
      provide: GetUsersUseCase,
      useFactory: (userRepo) => new GetUsersUseCase(userRepo),
      inject: [USER_REPOSITORY],
    },
    {
      provide: GetUserByIdUseCase,
      useFactory: (userRepo) => new GetUserByIdUseCase(userRepo),
      inject: [USER_REPOSITORY],
    },
    {
      provide: UpdateUserUseCase,
      useFactory: (userRepo, rbacRepo) =>
        new UpdateUserUseCase(userRepo, rbacRepo),
      inject: [USER_REPOSITORY, RBAC_REPOSITORY],
    },
    {
      provide: DeleteUserUseCase,
      useFactory: (userRepo) => new DeleteUserUseCase(userRepo),
      inject: [USER_REPOSITORY],
    },
    {
      provide: OverrideUserPermissionsUseCase,
      useFactory: (userRepo, rbacRepo) =>
        new OverrideUserPermissionsUseCase(userRepo, rbacRepo),
      inject: [USER_REPOSITORY, RBAC_REPOSITORY],
    },

    // Use Cases Factory Providers - Roles
    {
      provide: CreateRoleUseCase,
      useFactory: (roleRepo) => new CreateRoleUseCase(roleRepo),
      inject: [ROLE_REPOSITORY],
    },
    {
      provide: GetRolesUseCase,
      useFactory: (roleRepo) => new GetRolesUseCase(roleRepo),
      inject: [ROLE_REPOSITORY],
    },
    {
      provide: GetRoleByIdUseCase,
      useFactory: (roleRepo) => new GetRoleByIdUseCase(roleRepo),
      inject: [ROLE_REPOSITORY],
    },
    {
      provide: UpdateRoleUseCase,
      useFactory: (roleRepo) => new UpdateRoleUseCase(roleRepo),
      inject: [ROLE_REPOSITORY],
    },
    {
      provide: ToggleRoleStatusUseCase,
      useFactory: (roleRepo) => new ToggleRoleStatusUseCase(roleRepo),
      inject: [ROLE_REPOSITORY],
    },
    {
      provide: DeleteRoleUseCase,
      useFactory: (roleRepo) => new DeleteRoleUseCase(roleRepo),
      inject: [ROLE_REPOSITORY],
    },
    {
      provide: AssignRolePermissionsUseCase,
      useFactory: (rbacRepo) => new AssignRolePermissionsUseCase(rbacRepo),
      inject: [RBAC_REPOSITORY],
    },

    // Use Cases Factory Providers - Permissions
    {
      provide: GetGroupedPermissionsUseCase,
      useFactory: (rbacRepo) => new GetGroupedPermissionsUseCase(rbacRepo),
      inject: [RBAC_REPOSITORY],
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
    ROLE_REPOSITORY,
    JwtAsymmetricService,
    JwtAuthGuard,
    RbacGuard,
    IpSecurityService,
    IpFilterGuard,
    AuditInterceptor,
    JSendResponseInterceptor,
    GlobalExceptionFilter,
    CheckPermissionUseCase,
    RecordAuditLogUseCase,
  ],
})
export class CoreModule {}
