# 📖 Especificación del Módulo: Usuarios (`users`)

## 1. Visión General
El módulo de **Usuarios** es el encargado de gestionar el ciclo de vida de los usuarios dentro del sistema. Esto incluye la creación, actualización, eliminación (soft-delete), activación de cuentas mediante tokens de corta duración (48 horas) y la asignación de roles. 

Adicionalmente, este módulo permite la **sobrescritura de permisos a nivel de usuario (Modelo B)**, lo que permite conceder o denegar permisos específicos o módulos completos directamente a un usuario, independientemente de los roles que tenga asignados.

## 2. Modelo de Datos Lógico (Entidades Principales)

### Entidad: `User`
Representa a una persona con acceso al sistema.
- `id` (UUID, PK)
- `email` (String, Unique)
- `firstName` (String)
- `lastName` (String)
- `passwordHash` (String, Nullable)
- `isActive` (Boolean, Default: false)
- `isSuperAdmin` (Boolean, Default: false)
- `activationToken` (String, Nullable) - Hash almacenado del token de activación.
- `activationExpiresAt` (Timestamp, Nullable)
- Auditoría: `createdAt`, `updatedAt`, `deletedAt`, `createdById`

### Entidad: `UserPermissionOverride` (Nuevo)
Almacena las excepciones de permisos (Grant/Deny) asignadas directamente a un usuario.
- `id` (UUID, PK)
- `userId` (UUID, FK a User)
- `resourceType` (Enum: 'permission' | 'module')
- `resourceCode` (String) - Ej: 'users.create' o 'reports'
- `isGranted` (Boolean) - `true` para conceder (Grant), `false` para denegar (Deny)
- Auditoría: `createdAt`, `updatedAt`, `createdById`

### Relaciones:
- `User` pertenece a muchos `Role` (M:N mediante `UserRole`).
- `User` tiene muchos `UserPermissionOverride` (1:N).

## 3. Contratos REST API Principales

| Método | Endpoint | Descripción | Permisos Requeridos |
|--------|----------|-------------|---------------------|
| `POST` | `/api/v1/users` | Crea un usuario y genera token de activación. | `users.create` |
| `POST` | `/api/v1/users/activate` | Activa una cuenta con token y define contraseña. | Ninguno (`@Public`) |
| `POST` | `/api/v1/users/:id/resend-activation` | Regenera un token de activación (48 hrs). | `users.update` |
| `GET`  | `/api/v1/users` | Lista usuarios (paginación, filtros). | `users.read` |
| `GET`  | `/api/v1/users/:id` | Detalle de un usuario específico. | `users.read` |
| `PUT`  | `/api/v1/users/:id` | Actualiza información y roles de un usuario. | `users.update` |
| `DELETE` | `/api/v1/users/:id` | Elimina lógicamente un usuario. | `users.delete` |
| `PUT` | `/api/v1/users/permissions` | **Sobrescribe permisos y módulos a usuarios.** | `users.update` |

## 4. Escenarios de Fallo (Edge Cases)

1. **Intento de revocar permisos a un SuperAdmin:**
   - **Escenario:** Un administrador intenta denegar un permiso a un usuario que tiene `isSuperAdmin = true`.
   - **Comportamiento Esperado:** El sistema debe lanzar una excepción `ConflictException` (HTTP 409) indicando que no se pueden aplicar restricciones a un super administrador, ya que por diseño tienen acceso total.

2. **Sobrescritura contradictoria en la misma petición:**
   - **Escenario:** En la misma petición a `/api/v1/users/permissions`, se envía un permiso tanto en el arreglo `grantPermissions` como en `denyPermissions`.
   - **Comportamiento Esperado:** La API debe lanzar `BadRequestException` indicando que no puede haber superposición entre listas de grant y deny.

3. **Expiración del Token de Activación:**
   - **Escenario:** El usuario intenta activar su cuenta con un token que fue emitido hace más de 48 horas.
   - **Comportamiento Esperado:** La API responde con `UnauthorizedException` (o `BadRequestException`) y obliga al administrador a usar el endpoint de reenviar enlace.

## 5. Prototipos Visuales ASCII

### Pantalla: Gestión de Permisos por Usuario
```text
+-------------------------------------------------------------+
|  Usuarios > Sobrescribir Permisos                           |
|-------------------------------------------------------------|
| Usuarios Seleccionados: [ Juan Pérez ] [ María López ]      |
|                                                             |
| (+) Añadir Módulo Permitido     (+) Añadir Módulo Denegado  |
|     - [ ] Reportes (reports)        - [x] Auditoría (audit) |
|                                                             |
| (+) Añadir Permiso Permitido    (+) Añadir Permiso Denegado |
|     - [x] users.create              - [ ] roles.delete      |
|                                                             |
| (-) Limpiar Sobrescrituras      (-) Limpiar Sobrescrituras  |
|     - [ ] roles                     - [x] users.update      |
|                                                             |
|                       [ Cancelar ]  [ Aplicar Cambios ]     |
+-------------------------------------------------------------+
```
