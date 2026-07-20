# 📦 Changelog

Todas las modificaciones notables de este proyecto serán documentadas en este archivo.
El formato está basado en [Keep a Changelog](https://keepachangelog.com/es-ES/1.0.0/),
y este proyecto adhiere a [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

---

## [1.0.0] - 2026-07-20

### 🚀 Major Architectural Transformation (Resource Server RS256)
- **Desacoplamiento Total de Identidad (Resource Server Mode)**:
  - Remoción de la gestión de usuarios, login, contraseñas, roles y permisos locales hacia el `identity-service` centralizado.
  - `JwtAsymmetricService` desacoplado de la clave privada (`JWT_PRIVATE_KEY`), operando exclusivamente mediante la clave pública (`JWT_PUBLIC_KEY`) para verificación de firmas RS256 en memoria (Latencia 0).
  - `RbacGuard` transformado a un evaluador 100% apátrida (Stateless) que inspecciona directamente los permisos del payload del JWT (`permissions: string[]`).

### 📦 Added
- **Módulo de Ejemplo de Negocio (`Products`)**:
  - Implementación completa bajo Clean Architecture (`Product` entity, `IProductRepository`, `ProductOrmEntity`, `ProductTypeOrmRepository`, `GetProductsUseCase`, `CreateProductUseCase`, `ProductsController`).
  - Endpoints `/api/v1/products` (`GET` y `POST`) protegidos mediante `@RequirePermissions('products:read')` y `@RequirePermissions('products:create')`.

### 📚 Documentation
- Actualización de `README.md`, `intro.mdx` en Docusaurus con diagrama de secuencia Mermaid (`sequenceDiagram`) y guía rápida para desarrolladores.
- Reestructuración de la carpeta `docs/` (`core-architecture.md`, `core-dictionary.md`, `core-schema.sql`, `core.contract.md`, `qa-risk-report.md`, `security-hardening.md` y colecciones de Postman).

---

## [0.4.0] - 2026-07-20

### 🚀 Added
- **Módulo de Permisos y Overrides Granulares (`src/core/application/permissions`, `src/core/users`)**:
  - `GetGroupedPermissionsUseCase` y controlador `PermissionsController` para consulta de catálogo de permisos por módulo.
  - `AssignRolePermissionsUseCase` para asignación/sincronización en lote de permisos a roles.
  - `OverrideUserPermissionsUseCase` para concesión (grant), denegación (deny) y restablecimiento (reset) de permisos individuales a usuarios.
- **Seguridad y Control de Acceso por IP (`src/core/infrastructure/security`)**:
  - `IpSecurityService` con soporte para Blacklist / Whitelist dinámicas en base de datos e in-memory cache.
  - Guard `IpFilterGuard` para denegación de solicitudes de IPs no autorizadas o bloqueadas.
  - Throttling y protección contra ataques por fuerza bruta/abuso.
- **Auditoría Global (`src/core/infrastructure/audit`)**:
  - `AuditInterceptor` y `RecordAuditLogUseCase` para registro desacoplado de auditoría del sistema.

### 🛠️ Fixed
- Corrección de tipado estricto en mocks Jest para `IAuditLogRepository`, `IPasswordResetRepository` y `IRbacRepository`.
- Eliminación de propiedades obsoletas (`isDeleted`) en instanciación de entidades `User` dentro de las suites de prueba.

### 📚 Documentation
- Sincronización de contratos de API REST (`permissions.contract.md`), esquemas SQL, diccionarios de datos y reportes de QA hacia el portal Docusaurus (`website/docs/`).

## [0.3.0] - 2026-07-20

### 🚀 Added
- **Módulo de Gestión de Roles (`src/core/roles`)**:
  - **Dominio y Entidad Rica**: Entidad `Role` con campo `isActive`, métodos de actualización de detalles, alternancia de estado y borrado lógico (*soft delete*).
  - **Repositorios y Persistencia TypeORM**: Implementación de `TypeOrmRoleRepository` con conteo dinámico de usuarios asignados (`userCounts`), soporte para paginación, filtros por texto/estado y borrado lógico.
  - **Casos de Uso Desacoplados**:
    - `CreateRoleUseCase`: Creación con código único (`code`) en mayúsculas.
    - `GetRolesUseCase`: Listado paginado con metadatos y propiedad calculada `usersCount`.
    - `GetRoleByIdUseCase`: Obtención por ID con conteo de usuarios.
    - `UpdateRoleUseCase`: Edición de nombre y descripción manteniendo inmutable el código.
    - `ToggleRoleStatusUseCase`: Activación / desactivación de disponibilidad de roles.
    - `DeleteRoleUseCase`: Eliminación con validación estricta de asignaciones (`usersCount === 0`).
  - **Controlador REST API**: `RolesController` en `/api/v1/roles` decorado con `@RequirePermissions()` (`roles.read`, `roles.create`, `roles.update`, `roles.delete`).
  - **Pruebas Unitarias**: Suite completa de pruebas unitarias en `roles.use-case.spec.ts`.
- **Documentación Técnica del Módulo de Roles**:
  - Especificación funcional en [roles-module.spec.md](file:///c:/Projects/NODE/seed-api/docs/roles/roles-module.spec.md).
  - Diccionario de datos en [roles-dictionary.md](file:///c:/Projects/NODE/seed-api/docs/roles/roles-dictionary.md).
  - Script DDL PostgreSQL en [roles-schema.sql](file:///c:/Projects/NODE/seed-api/docs/roles/roles-schema.sql).
  - Contrato API REST en [roles.contract.md](file:///c:/Projects/NODE/seed-api/docs/roles/roles.contract.md).
  - Colección de Postman individual en [roles.postman_collection.json](file:///c:/Projects/NODE/seed-api/docs/roles/roles.postman_collection.json).
  - Colección de Postman global actualizada en [seed_api.postman_collection.json](file:///c:/Projects/NODE/seed-api/docs/seed_api.postman_collection.json).
  - Reporte de Riesgos Obligatorio de QA en [qa-risk-report.md](file:///c:/Projects/NODE/seed-api/docs/roles/qa-risk-report.md).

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
