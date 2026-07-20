# 🗄️ Diccionario de Datos: Módulo de Usuarios

Este documento describe las estructuras de base de datos físicas para el módulo de usuarios, incluyendo la nueva tabla para las sobrescrituras de permisos (Modelo B).

## Tabla: `users`
Almacena la información principal de identidad y acceso al sistema.

| Columna | Tipo Físico (PostgreSQL) | Restricciones / Índices | Descripción |
|---------|--------------------------|-------------------------|-------------|
| `id` | `UUID` | `PRIMARY KEY`, `DEFAULT gen_random_uuid()` | Identificador único del usuario. |
| `email` | `VARCHAR(255)` | `UNIQUE`, `NOT NULL` | Correo electrónico usado para login. |
| `first_name` | `VARCHAR(100)` | `NOT NULL` | Nombres del usuario. |
| `last_name` | `VARCHAR(100)` | `NOT NULL` | Apellidos del usuario. |
| `password_hash` | `VARCHAR(255)` | `NULL` | Hash bcrypt de la contraseña. Nulo si no se ha activado. |
| `is_active` | `BOOLEAN` | `DEFAULT false` | Indica si el usuario puede ingresar al sistema. |
| `is_super_admin`| `BOOLEAN` | `DEFAULT false` | Si es true, elude todas las validaciones de permisos. |
| `activation_token`| `VARCHAR(255)` | `NULL` | Hash SHA-256 del token temporal de activación. |
| `activation_expires_at`| `TIMESTAMP WITH TIME ZONE` | `NULL` | Fecha máxima para usar el token de activación. |
| `created_at` | `TIMESTAMP WITH TIME ZONE` | `DEFAULT CURRENT_TIMESTAMP` | Fecha de creación. |
| `updated_at` | `TIMESTAMP WITH TIME ZONE` | `DEFAULT CURRENT_TIMESTAMP` | Última actualización. |
| `deleted_at` | `TIMESTAMP WITH TIME ZONE` | `NULL` | Soft delete. |
| `created_by_id` | `UUID` | `FK` a `users(id)`, `NULL` | Quién creó este registro. |

## Tabla: `user_roles`
Tabla intermedia para la asignación de roles a usuarios.

| Columna | Tipo Físico | Restricciones / Índices | Descripción |
|---------|-------------|-------------------------|-------------|
| `user_id` | `UUID` | `PRIMARY KEY`, `FK` a `users(id)` `ON DELETE CASCADE` | ID del usuario. |
| `role_id` | `UUID` | `PRIMARY KEY`, `FK` a `roles(id)` `ON DELETE CASCADE` | ID del rol asignado. |
| `created_at`| `TIMESTAMP` | `DEFAULT CURRENT_TIMESTAMP` | Fecha de asignación. |

## Tabla: `user_permission_overrides`
Almacena los permisos o módulos directamente asignados o denegados a un usuario específico (Modelo B de Permisos).

| Columna | Tipo Físico (PostgreSQL) | Restricciones / Índices | Descripción |
|---------|--------------------------|-------------------------|-------------|
| `id` | `UUID` | `PRIMARY KEY`, `DEFAULT gen_random_uuid()` | Identificador de la sobrescritura. |
| `user_id` | `UUID` | `FK` a `users(id)` `ON DELETE CASCADE`, `NOT NULL` | Usuario afectado por la excepción. |
| `resource_type` | `VARCHAR(20)` | `CHECK (resource_type IN ('module', 'permission'))` | Tipo de recurso: módulo completo o permiso granular. |
| `resource_code` | `VARCHAR(100)` | `NOT NULL` | Código del recurso (ej: 'users.create' o 'reports'). |
| `is_granted` | `BOOLEAN` | `NOT NULL` | `true` si es Grant (Conceder), `false` si es Deny (Denegar). |
| `created_at` | `TIMESTAMP WITH TIME ZONE` | `DEFAULT CURRENT_TIMESTAMP` | Fecha de creación de la excepción. |
| `updated_at` | `TIMESTAMP WITH TIME ZONE` | `DEFAULT CURRENT_TIMESTAMP` | Fecha de última actualización. |
| `created_by_id` | `UUID` | `FK` a `users(id)`, `NULL` | Quién aplicó la sobrescritura. |

**Índices Relevantes:**
- `UNIQUE INDEX idx_user_permission_override_unique` sobre `(user_id, resource_type, resource_code)`. Garantiza que un usuario no tenga entradas duplicadas para un mismo recurso.
- `INDEX idx_user_permission_overrides_user` sobre `(user_id)`. Para cargar rápidamente los overrides durante el login.
