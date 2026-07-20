# 🏛️ Documentación de Arquitectura: Módulo Core (`src/core`)

Este documento detalla el funcionamiento técnico, decisiones de diseño y patrones arquitectónicos aplicados en el módulo `core` del sistema, construido bajo **Domain-Driven Design (DDD)** y **Clean Architecture** en NestJS.

---

## 1. Visión General de la Arquitectura DDD

El módulo `core` está desacoplado de la infraestructura del framework a través de 4 capas con inversión de dependencias:

```mermaid
graph TD
    subgraph Presentation [Capa de Presentación]
        Controllers[Auth / IAM Controllers]
    end

    subgraph Infrastructure [Capa de Infraestructura]
        JwtService[JwtAsymmetricService RS256]
        JwtGuard[JwtAuthGuard]
        RbacGuard[RbacGuard]
        AuditInterceptor[AuditInterceptor]
        JSendInterceptor[JSendInterceptor]
    end

    subgraph Application [Capa de Aplicación]
        LoginUC[LoginUseCase]
        ResetPasswordUC[ResetPasswordUseCase]
        CheckPermUC[CheckPermissionUseCase]
        RecordAuditUC[RecordAuditLogUseCase]
    end

    subgraph Domain [Capa de Dominio]
        Entities[User, Role, Permission, AuditLog]
        ValueObjects[Email, PasswordHash]
        RepoContracts[IUserRepository, IAuditLogRepository]
    end

    Controllers --> Application
    Application --> Domain
    Infrastructure ..|> RepoContracts
    Infrastructure --> Application
```

### Principios Fundamentales
1. **Regla de Dependencia**: Las capas externas (`infrastructure`, `presentation`) dependen de las internas (`application`, `domain`), nunca al revés.
2. **Contratos de Repositorio**: La capa de dominio define interfaces (ej. `IAuditLogRepository`), y la capa de infraestructura provee las implementaciones en ORM (TypeORM / Prisma / Drizzle).

---

## 2. Autenticación Asimétrica JWT (RS256)

A diferencia de algoritmos simétricos (HS256) que usan una única contraseña compartida, el sistema implementa **RS256** (criptografía asimétrica de par de llaves):

```text
[ Servidor de Autenticación ] --- (Firma con Clave Privada RS256) ---> Token JWT
                                                                          |
[ Servicios / Guards ] <--- (Verifica con Clave Pública RS256) -----------+
```

### Ventajas de RS256:
- **Seguridad**: La clave privada (`JWT_PRIVATE_KEY`) nunca se expone fuera del servicio emisor de tokens.
- **Verificación Distribuida**: Cualquier otro microservicio o guard solo necesita la clave pública (`JWT_PUBLIC_KEY`) para validar la autenticidad sin poder crear tokens falsos.

### Flujo en `JwtAuthGuard`:
1. Extrae el token del header `Authorization: Bearer <token>`.
2. Verifica la firma contra `JWT_PUBLIC_KEY`.
3. Inyecta el `payload` decodificado en `request.user`.

---

## 3. Control de Acceso Basado en Roles (RBAC)

El control de acceso opera mediante el decorador `@RequirePermissions(...)` y el guard `RbacGuard`.

### Ejemplo de Uso en Controlador:
```typescript
@Get('users')
@RequirePermissions('users.read')
async getUsers() {
  return this.userService.findAll();
}
```

### Lógica del `RbacGuard`:
1. Comprueba si la ruta es pública (`@Public()`).
2. Verifica si el usuario autenticado tiene la bandera `isSuperAdmin === true` (bypass de permisos).
3. Resuelve los permisos requeridos del decorador `@RequirePermissions()`.
4. Invoca `CheckPermissionUseCase` para validar si el rol asignado al usuario posee todos los códigos de permiso necesarios.

---

## 4. Auditoría Avanzada de Mutaciones (`AuditInterceptor`)

El `AuditInterceptor` actúa de forma global o por módulo interceptando todas las peticiones HTTP mutacionales (`POST`, `PUT`, `PATCH`, `DELETE`).

### Reglas de Auditoría por Acción:

| Acción | Método HTTP | Información Capturada |
| :--- | :--- | :--- |
| **`CREATE`** | `POST` | Payload de entrada (sanitizado sin contraseñas) y nuevo estado producido. |
| **`UPDATE`** | `PUT` / `PATCH` | **`previous_state`** (estado de la entidad antes de mutar) vs **`new_state`** (estado final). Permite auditoría de diferencias (diffs). |
| **`DELETE`** | `DELETE` | **Snapshot completo del objeto** antes de ser eliminado físicamente o marcado como borrado (*soft delete* con `deleted_at`). |

### Ejemplo de Log Registrado (`audit_logs`):
```json
{
  "id": "e4a19b88-12ab-4c91-b32e-123456789abc",
  "userId": "a3bb189e-8bf9-38b4-982c-49723019e123",
  "action": "UPDATE",
  "entityName": "users",
  "entityId": "u99-456",
  "previousState": {
    "id": "u99-456",
    "name": "Juan Perez",
    "email": "juan@example.com",
    "role": "OPERATOR"
  },
  "newState": {
    "id": "u99-456",
    "name": "Juan Perez",
    "email": "juan.perez@example.com",
    "role": "ADMIN"
  },
  "ipAddress": "192.168.1.50",
  "userAgent": "Mozilla/5.0 ...",
  "createdAt": "2026-07-20T00:15:00.000Z"
}
```

---

## 5. Respuestas Estandarizadas y Helpers

Para garantizar un contrato de API consistente a los clientes frontend, el sistema utiliza el estándar **JSend** mediante `JSendInterceptor` y el helper estático `Responses`.

### helper `Responses` (`src/core/infrastructure/http/helpers/responses.helper.ts`):

```typescript
// En tus controladores o use cases:
return Responses.ok(data, 'Operación realizada con éxito');
return Responses.created(newUser);
return Responses.badRequest('El correo ya está registrado');
```

### Estructura de Respuesta JSend:

#### Éxito (HTTP 200 / 201)
```json
{
  "status": "success",
  "data": {
    "id": "123",
    "name": "Ejemplo"
  }
}
```

#### Fallo de Validación / Cliente (HTTP 400 / 401 / 403 / 404)
```json
{
  "status": "fail",
  "data": {
    "message": "Token inválido o expirado"
  }
}
```

#### Error del Servidor (HTTP 500)
```json
{
  "status": "error",
  "message": "Error interno en el servidor"
}
```
