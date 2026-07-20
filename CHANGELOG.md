# 📦 Changelog

Todas las modificaciones notables de este proyecto serán documentadas en este archivo.
El formato está basado en [Keep a Changelog](https://keepachangelog.com/es-ES/1.0.0/),
y este proyecto adhiere a [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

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
