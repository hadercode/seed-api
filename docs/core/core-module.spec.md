# 📋 Especificación Técnica del Módulo Core (`src/core`)

## 🎯 Objetivo y Alcance
Establecer el módulo `core` del sistema bajo los principios de **Domain-Driven Design (DDD)** y **Clean Architecture** en NestJS. Este módulo centralizará los siguientes pilares del sistema:

1. **Autenticación Asimétrica (JWT RS256)** con Clave Pública (`public.pem` / `JWT_PUBLIC_KEY`) y Clave Privada (`private.pem` / `JWT_PRIVATE_KEY`).
2. **Recuperación de Contraseñas** (Generación de tokens firmados/encriptados con expiración y flujo seguro de restablecimiento).
3. **RBAC Híbrido (Role-Based Access Control con Sobrescritura Directa de Permisos por Usuario - Modelo B)** mediante `PermissionsGuard` y el decorador `@RequirePermissions()`. Permite concesión (`is_granted = true`) o revocación (`is_granted = false`) explícita a usuarios individuales.
4. **Auditoría Avanzada de Transacciones (`AuditInterceptor`)**:
   - **`CREATE`**: Guarda el payload sanitizado recibido.
   - **`UPDATE`**: Registra el estado **anterior (previous_state)** y el estado **nuevo (new_state)** para trazar el cambio campo por campo.
   - **`DELETE`**: Captura todo el objeto previo antes de marcarlo como borrado (soporte para *soft delete* o borrado físico).
5. **Formato Unificado de Respuestas**: `JSendInterceptor`, `GlobalHttpExceptionFilter` y el helper estático `Responses` (`Responses.ok`, `Responses.created`, `Responses.badRequest`, etc.).

---

## 🗄️ Modelo de Datos Lógico (PostgreSQL)

```mermaid
erDiagram
    USERS ||--o{ USER_ROLES : has
    ROLES ||--o{ USER_ROLES : assigned_to
    ROLES ||--o{ ROLE_PERMISSIONS : has
    PERMISSIONS ||--o{ ROLE_PERMISSIONS : assigned_to
    USERS ||--o{ USER_PERMISSIONS : overrides
    PERMISSIONS ||--o{ USER_PERMISSIONS : overridden_for
    USERS ||--o{ PASSWORD_RESETS : requests
    USERS ||--o{ AUDIT_LOGS : performs

    USERS {
        uuid id PK
        string email UK
        string password_hash
        string first_name
        string last_name
        boolean is_active
        boolean is_super_admin
        timestamp created_at
        timestamp updated_at
        timestamp deleted_at
    }

    ROLES {
        uuid id PK
        string code UK
        string name
        string description
        timestamp created_at
        timestamp updated_at
    }

    PERMISSIONS {
        uuid id PK
        string code UK
        string module
        string description
    }

    USER_ROLES {
        uuid user_id FK
        uuid role_id FK
    }

    ROLE_PERMISSIONS {
        uuid role_id FK
        uuid permission_id FK
    }

    USER_PERMISSIONS {
        uuid user_id FK
        uuid permission_id FK
        boolean is_granted "true = GRANT, false = DENY"
        timestamp created_at
    }

    PASSWORD_RESETS {
        uuid id PK
        uuid user_id FK
        string token_hash UK
        timestamp expires_at
        timestamp used_at
        timestamp created_at
    }

    AUDIT_LOGS {
        uuid id PK
        uuid user_id FK
        string action "CREATE | UPDATE | DELETE | LOGIN"
        string entity_name
        string entity_id
        jsonb previous_state
        jsonb new_state
        jsonb payload
        string ip_address
        string user_agent
        timestamp created_at
    }
```

---

## 🏗️ Estructura de Directorios DDD (`src/core/`)

```text
src/core/
├── domain/                                 # Lógica Pura de Dominio
│   ├── entities/
│   │   ├── user.entity.ts
│   │   ├── role.entity.ts
│   │   ├── permission.entity.ts
│   │   ├── password-reset.entity.ts
│   │   └── audit-log.entity.ts
│   ├── value-objects/
│   │   ├── email.vo.ts
│   │   └── password-hash.vo.ts
│   ├── repositories/                       # Interfaces (Contratos)
│   │   ├── user.repository.interface.ts
│   │   ├── rbac.repository.interface.ts
│   │   ├── password-reset.repository.interface.ts
│   │   └── audit-log.repository.interface.ts
│   └── exceptions/
│       ├── domain.exception.ts
│       └── unauthorized.exception.ts
│
├── application/                            # Casos de Uso
│   ├── auth/
│   │   ├── login.use-case.ts
│   │   ├── refresh-token.use-case.ts
│   │   ├── request-password-reset.use-case.ts
│   │   └── reset-password.use-case.ts
│   ├── rbac/
│   │   └── check-permission.use-case.ts
│   └── audit/
│       └── record-audit-log.use-case.ts
│
├── infrastructure/                         # Framework & Adaptadores
│   ├── auth/
│   │   ├── jwt/
│   │   │   ├── jwt-asymmetric.service.ts   # RS256 Private/Public key
│   │   │   └── jwt.strategy.ts
│   │   ├── guards/
│   │   │   ├── jwt-auth.guard.ts           # Middleware de Autenticación
│   │   │   └── rbac.guard.ts               # Middleware de Autorización RBAC
│   │   └── decorators/
│   │       ├── current-user.decorator.ts
│   │       ├── require-permissions.decorator.ts
│   │       └── public.decorator.ts
│   ├── audit/
│   │   ├── interceptors/
│   │   │   └── audit.interceptor.ts        # Interceptor de Auditoría (Diff & Snapshots)
│   │   └── services/
│   │       └── state-inspector.service.ts  # Servicio para capturar estado previo/nuevo
│   └── http/
│       ├── interceptors/
│       │   └── jsend-response.interceptor.ts
│       ├── filters/
│       │   └── global-exception.filter.ts
│       └── helpers/
│           └── responses.helper.ts         # Responses.ok(), Responses.created(), etc.
│
└── presentation/                           # Controladores REST API
    └── controllers/
        └── auth.controller.ts
```

---

## 📡 Contratos de REST API

### 1. Autenticación (Login)
- **POST** `/api/v1/auth/login`
- **Request Body**:
```json
{
  "email": "admin@example.com",
  "password": "SecretPassword123!"
}
```
- **Response Body (200 OK)**:
```json
{
  "status": "success",
  "data": {
    "accessToken": "eyJhbGciOiJSUzI1NiIs...",
    "refreshToken": "eyJhbGciOiJSUzI1NiIs...",
    "user": {
      "id": "a3bb189e-8bf9-38b4-982c-49723019e123",
      "email": "admin@example.com",
      "roles": ["ADMIN"]
    }
  }
}
```

### 2. Solicitud de Recuperación de Contraseña
- **POST** `/api/v1/auth/forgot-password`
- **Request Body**:
```json
{
  "email": "user@example.com"
}
```
- **Response Body (200 OK)**:
```json
{
  "status": "success",
  "data": {
    "message": "Si el correo existe en nuestra base de datos, recibirás un enlace de recuperación."
  }
}
```

### 3. Restablecimiento de Contraseña
- **POST** `/api/v1/auth/reset-password`
- **Request Body**:
```json
{
  "token": "reset_token_hash_here",
  "newPassword": "NewSecurePassword123!"
}
```
- **Response Body (200 OK)**:
```json
{
  "status": "success",
  "data": {
    "message": "Contraseña actualizada exitosamente."
  }
}
```

---

## 🛑 Escenarios de Fallo y Manejo de Errores (Edge Cases)

| Escenario | Causa Raíz | Respuesta Esperada |
| :--- | :--- | :--- |
| **Token Invalidad / Modificado** | Firma RS256 no coincide con la clave pública o expiró | `401 Unauthorized`: `{ "status": "fail", "message": "Token inválido o expirado" }` |
| **Permisos Insuficientes en RBAC** | El usuario autenticado carece del permiso solicitado en `@RequirePermissions()` | `403 Forbidden`: `{ "status": "fail", "message": "No tienes permisos suficientes para realizar esta acción" }` |
| **Token de Reset Expirado o Usado** | Intento de reutilizar un token de contraseña caducado o previamente consumido | `400 Bad Request`: `{ "status": "fail", "message": "El enlace de recuperación es inválido o ha caducado" }` |
| **Fallo al Capturar Estado Anterior en Audit** | La entidad a actualizar o eliminar no fue encontrada antes de mutar | El `AuditInterceptor` registra el evento con estatus `FAILED` y la traza del error en `audit_logs` sin interrumpir el flujo. |

---

## 🎨 Mockups Visuales ASCII (Prototipos de Interfaz de Usuario)

### Mockup 1: Pantalla de Login (Inicio de Sesión)
```text
+-----------------------------------------------------------------------+
|                                                                       |
|                          [ LOGO EMPRESA ]                             |
|                                                                       |
|                     Iniciar Sesión en el Sistema                      |
|                                                                       |
|   Correo Electrónico:                                                 |
|   [ usuario@empresa.com                                           ]   |
|                                                                       |
|   Contraseña:                                                         |
|   [ ******************                                            ]   |
|                                                                       |
|   [x] Recordar mi usuario            [ ¿Olvidaste tu contraseña? ]    |
|                                                                       |
|   +---------------------------------------------------------------+   |
|   |                       [ INICIAR SESIÓN ]                      |   |
|   +---------------------------------------------------------------+   |
|                                                                       |
+-----------------------------------------------------------------------+
```

### Mockup 2: Recuperación de Contraseña
```text
+-----------------------------------------------------------------------+
|                                                                       |
|                     Recuperar Acceso a la Cuenta                      |
|                                                                       |
|   Ingresa tu correo electrónico registrado para enviarte las           |
|   instrucciones de restablecimiento.                                  |
|                                                                       |
|   Correo Electrónico:                                                 |
|   [ usuario@empresa.com                                           ]   |
|                                                                       |
|   +---------------------------------------------------------------+   |
|   |                  [ ENVIAR ENLACE DE RECUPERACIÓN ]            |   |
|   +---------------------------------------------------------------+   |
|                                                                       |
|   < Volver al inicio de sesión                                        |
|                                                                       |
+-----------------------------------------------------------------------+
```

### Mockup 3: Restablecer Contraseña
```text
+-----------------------------------------------------------------------+
|                                                                       |
|                      Crear Nueva Contraseña                           |
|                                                                       |
|   Nueva Contraseña:                                                   |
|   [ ******************                                            ]   |
|                                                                       |
|   Confirmar Nueva Contraseña:                                         |
|   [ ******************                                            ]   |
|                                                                       |
|   Requisitos:                                                         |
|   [v] Mínimo 8 caracteres    [v] Al menos 1 número                    |
|   [v] Al menos 1 mayúscula   [v] Al menos 1 carácter especial        |
|                                                                       |
|   +---------------------------------------------------------------+   |
|   |                   [ GUARDAR NUEVA CONTRASEÑA ]                |   |
|   +---------------------------------------------------------------+   |
|                                                                       |
+-----------------------------------------------------------------------+
```
