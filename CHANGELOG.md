# 📦 Changelog

Todas las modificaciones notables de este proyecto serán documentadas en este archivo.
El formato está basado en [Keep a Changelog](https://keepachangelog.com/es-ES/1.0.0/),
y este proyecto adhiere a [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

---

## [0.2.0] - 2026-07-20

### 🚀 Added
- **Módulo de Gestión de Usuarios (`src/core/users`) y Persistencia TypeORM**:
  - Entidades Orm de TypeORM (`UserOrmEntity`, `RoleOrmEntity`, `PermissionOrmEntity`, `PasswordResetOrmEntity`) mapeadas a base de datos PostgreSQL.
  - Repositorios de infraestructura con TypeORM (`TypeOrmUserRepository`, `TypeOrmRbacRepository`, `TypeOrmPasswordResetRepository`).
  - **Flujo de Invitación y Activación de Cuenta (48 hrs)**: Generación de token temporal de activación al crear usuario inactivo (`CreateUserUseCase`), reenvío/regeneración de enlace (`ResendActivationUseCase`) y activación con definición de contraseña (`ActivateUserUseCase`).
  - **Asignación de Múltiples Roles**: Soporte para relacionar uno o varios roles por usuario (`user_roles`).
  - **CRUD Completo de Usuarios**: Consulta paginada con filtros y búsqueda (`GetUsersUseCase`), obtención de detalle (`GetUserByIdUseCase`), actualización de perfil/roles (`UpdateUserUseCase`) y soft-delete (`DeleteUserUseCase`).
  - **Controlador REST API**: `UsersController` con endpoints seguros mediante `@RequirePermissions()` y Swagger documentation.
- **Documentación Técnica de Usuarios**:
  - Contrato de API en [users.contract.md](file:///c:/Projects/NODE/seed-api/docs/users/users.contract.md).
  - Colección de Postman en [users.postman_collection.json](file:///c:/Projects/NODE/seed-api/docs/users/users.postman_collection.json).

---

## [0.1.0] - 2026-07-20

### 🚀 Added
- **Módulo Core (`src/core`) bajo DDD y Clean Architecture**:
  - **Autenticación Asimétrica JWT (RS256)**: Implementación de firma con clave privada y verificación con clave pública en `JwtAsymmetricService` y `JwtAuthGuard`.
  - **Control de Acceso Basado en Roles (RBAC)**: Decorador `@RequirePermissions()` con notación por punto (`users.create`), `RbacGuard` y soporte para SuperAdmin.
  - **Auditoría Avanzada de Mutaciones (`AuditInterceptor`)**: Captura de payload en `CREATE`, diff de estado anterior vs. nuevo (`previousState` vs `newState`) en `UPDATE`, y snapshot del objeto completo en `DELETE`.
  - **Recuperación de Contraseñas**: Casos de uso `RequestPasswordResetUseCase` y `ResetPasswordUseCase` con tokens hash SHA-256 de uso único y expiración a 60 min.
  - **Formato Unificado de Respuestas**: `JSendResponseInterceptor`, `GlobalExceptionFilter` y helper estático `Responses`.
- **Documentación Técnica**:
  - Especificación del módulo core en [core-module.spec.md](file:///c:/Projects/NODE/seed-api/docs/specs/core-module.spec.md).
  - Documentación de arquitectura en [core-architecture.md](file:///c:/Projects/NODE/seed-api/docs/architecture/core-architecture.md).
  - Diccionario de datos en [core-dictionary.md](file:///c:/Projects/NODE/seed-api/docs/database/core-dictionary.md).
  - Script DDL PostgreSQL en [core-schema.sql](file:///c:/Projects/NODE/seed-api/docs/database/core-schema.sql).
  - Contrato de API en [core.contract.md](file:///c:/Projects/NODE/seed-api/docs/contracts/core.contract.md).
  - Colección ejecutable en [core.postman_collection.json](file:///c:/Projects/NODE/seed-api/docs/postman/core.postman_collection.json).
  - Reporte de Riesgos Obligatorio de QA en [qa-risk-report.md](file:///c:/Projects/NODE/seed-api/docs/qa/qa-risk-report.md).
