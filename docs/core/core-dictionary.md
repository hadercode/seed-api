# 🗄️ Diccionario de Datos del Módulo Core (`src/core`)

Este documento define la estructura física de base de datos PostgreSQL, tipos de datos exactos, relaciones, índices de rendimiento y políticas de auditoría para el módulo `core`.

---

## 1. Tabla `users` (Usuarios del Sistema)
Almacena las credenciales principales y banderas de estado de los usuarios.

| Columna | Tipo de Dato | Modificadores | Descripción |
| :--- | :--- | :--- | :--- |
| `id` | `UUID` | `PK, DEFAULT gen_random_uuid()` | Identificador único universal del usuario. |
| `email` | `VARCHAR(255)` | `UNIQUE, NOT NULL` | Correo electrónico de acceso. |
| `password_hash` | `VARCHAR(255)` | `NOT NULL` | Hash de la contraseña (Bcrypt / Argon2). |
| `first_name` | `VARCHAR(100)` | `NOT NULL` | Nombre(s) del usuario. |
| `last_name` | `VARCHAR(100)` | `NOT NULL` | Apellido(s) del usuario. |
| `is_active` | `BOOLEAN` | `NOT NULL, DEFAULT true` | Estado del usuario en el sistema. |
| `is_super_admin` | `BOOLEAN` | `NOT NULL, DEFAULT false` | Bypass global de permisos RBAC. |
| `created_at` | `TIMESTAMPTZ` | `NOT NULL, DEFAULT CURRENT_TIMESTAMP` | Fecha de creación. |
| `updated_at` | `TIMESTAMPTZ` | `NOT NULL, DEFAULT CURRENT_TIMESTAMP` | Fecha de última modificación. |
| `deleted_at` | `TIMESTAMPTZ` | `NULLABLE` | Fecha de borrado lógico (*soft delete*). |
| `created_by_id` | `UUID` | `NULLABLE, FK -> users(id)` | Usuario creador del registro. |

**Índices:**
- `idx_users_email`: B-Tree en `email`.
- `idx_users_deleted_at`: B-Tree en `deleted_at` (para consultas omitiendo borrados).

---

## 2. Tabla `roles` (Roles de RBAC)
Define los roles del sistema asignables a usuarios.

| Columna | Tipo de Dato | Modificadores | Descripción |
| :--- | :--- | :--- | :--- |
| `id` | `UUID` | `PK, DEFAULT gen_random_uuid()` | Identificador del rol. |
| `code` | `VARCHAR(50)` | `UNIQUE, NOT NULL` | Código único en mayúsculas (ej. `ADMIN`, `OPERATOR`). |
| `name` | `VARCHAR(100)` | `NOT NULL` | Nombre descriptivo del rol. |
| `description` | `TEXT` | `NULLABLE` | Detalle o propósito del rol. |
| `created_at` | `TIMESTAMPTZ` | `NOT NULL, DEFAULT CURRENT_TIMESTAMP` | Fecha de creación. |
| `updated_at` | `TIMESTAMPTZ` | `NOT NULL, DEFAULT CURRENT_TIMESTAMP` | Fecha de actualización. |
| `deleted_at` | `TIMESTAMPTZ` | `NULLABLE` | Fecha de borrado lógico. |
| `created_by_id` | `UUID` | `NULLABLE, FK -> users(id)` | Usuario creador. |

---

## 3. Tabla `permissions` (Permisos del Sistema)
Almacena el catálogo de permisos granulares por módulo.

| Columna | Tipo de Dato | Modificadores | Descripción |
| :--- | :--- | :--- | :--- |
| `id` | `UUID` | `PK, DEFAULT gen_random_uuid()` | Identificador único del permiso. |
| `code` | `VARCHAR(100)` | `UNIQUE, NOT NULL` | Código de permiso (ej. `users.create`, `users.update`). |
| `module` | `VARCHAR(50)` | `NOT NULL` | Módulo funcional asociado (ej. `users`, `auth`). |
| `description` | `TEXT` | `NULLABLE` | Explicación del permiso. |
| `created_at` | `TIMESTAMPTZ` | `NOT NULL, DEFAULT CURRENT_TIMESTAMP` | Fecha de creación. |

---

## 4. Tabla Intermedia `user_roles`
Relación N:M entre usuarios y roles.

| Columna | Tipo de Dato | Modificadores | Descripción |
| :--- | :--- | :--- | :--- |
| `user_id` | `UUID` | `FK -> users(id) ON DELETE CASCADE` | ID del usuario. |
| `role_id` | `UUID` | `FK -> roles(id) ON DELETE CASCADE` | ID del rol. |

**Clave Primaria Compuesta:** `(user_id, role_id)`

---

## 5. Tabla Intermedia `role_permissions`
Relación N:M entre roles y permisos.

| Columna | Tipo de Dato | Modificadores | Descripción |
| :--- | :--- | :--- | :--- |
| `role_id` | `UUID` | `FK -> roles(id) ON DELETE CASCADE` | ID del rol. |
| `permission_id` | `UUID` | `FK -> permissions(id) ON DELETE CASCADE` | ID del permiso. |

**Clave Primaria Compuesta:** `(role_id, permission_id)`

---

## 6. Tabla Intermedia `user_permissions` (Sobrescrituras de Permisos de Usuario)
Sobrescrituras directas por usuario (Modelo B: Grant/Deny). Permite otorgar (`is_granted = true`) o revocar (`is_granted = false`) permisos específicos a un usuario sin modificar ni duplicar sus roles.

| Columna | Tipo de Dato | Modificadores | Descripción |
| :--- | :--- | :--- | :--- |
| `user_id` | `UUID` | `FK -> users(id) ON DELETE CASCADE` | ID del usuario. |
| `permission_id` | `UUID` | `FK -> permissions(id) ON DELETE CASCADE` | ID del permiso a sobrescribir. |
| `is_granted` | `BOOLEAN` | `NOT NULL, DEFAULT true` | `true` = Conceder (GRANT), `false` = Revocar (DENY). |
| `created_at` | `TIMESTAMPTZ` | `NOT NULL, DEFAULT CURRENT_TIMESTAMP` | Fecha de asignación. |
| `created_by_id` | `UUID` | `NULLABLE, FK -> users(id)` | Usuario asignador. |

**Clave Primaria Compuesta:** `(user_id, permission_id)`

**Índices:**
- `idx_user_permissions_user_id`: B-Tree en `user_id`.

---

## 7. Tabla `password_resets` (Tokens de Recuperación)
Gestión de solicitudes de recuperación de contraseña.

| Columna | Tipo de Dato | Modificadores | Descripción |
| :--- | :--- | :--- | :--- |
| `id` | `UUID` | `PK, DEFAULT gen_random_uuid()` | Identificador del registro. |
| `user_id` | `UUID` | `FK -> users(id) ON DELETE CASCADE` | Usuario solicitante. |
| `token_hash` | `VARCHAR(255)` | `UNIQUE, NOT NULL` | Hash del token de restablecimiento. |
| `expires_at` | `TIMESTAMPTZ` | `NOT NULL` | Fecha y hora de expiración. |
| `used_at` | `TIMESTAMPTZ` | `NULLABLE` | Fecha en la que fue consumido. |
| `created_at` | `TIMESTAMPTZ` | `NOT NULL, DEFAULT CURRENT_TIMESTAMP` | Fecha de creación. |

---

## 8. Tabla `audit_logs` (Histórico de Auditoría)
Almacena el registro inmutable de mutaciones y operaciones en el sistema.

| Columna | Tipo de Dato | Modificadores | Descripción |
| :--- | :--- | :--- | :--- |
| `id` | `UUID` | `PK, DEFAULT gen_random_uuid()` | ID único de la auditoría. |
| `user_id` | `UUID` | `NULLABLE, FK -> users(id) ON DELETE SET NULL` | Usuario que ejecutó la acción. |
| `action` | `VARCHAR(20)` | `NOT NULL` | Operación realizada (`CREATE`, `UPDATE`, `DELETE`, `LOGIN`). |
| `entity_name` | `VARCHAR(100)` | `NOT NULL` | Entidad o recurso afectado (ej. `users`). |
| `entity_id` | `VARCHAR(100)` | `NOT NULL` | ID del registro afectado. |
| `previous_state` | `JSONB` | `NULLABLE` | Snapshot del objeto **antes** de mutar (`UPDATE` / `DELETE`). |
| `new_state` | `JSONB` | `NULLABLE` | Snapshot del objeto **después** de mutar (`CREATE` / `UPDATE`). |
| `payload` | `JSONB` | `NULLABLE` | Payload recibido en el request (sanitizado). |
| `ip_address` | `VARCHAR(45)` | `NOT NULL` | Dirección IP de la petición. |
| `user_agent` | `TEXT` | `NULLABLE` | Browser o cliente HTTP de la solicitud. |
| `created_at` | `TIMESTAMPTZ` | `NOT NULL, DEFAULT CURRENT_TIMESTAMP` | Timestamp del evento. |

**Índices de Rendimiento:**
- `idx_audit_logs_user_id`: B-Tree en `user_id`.
- `idx_audit_logs_entity`: B-Tree en `(entity_name, entity_id)`.
- `idx_audit_logs_action`: B-Tree en `action`.
- `idx_audit_logs_created_at`: BRIN o B-Tree en `created_at`.

