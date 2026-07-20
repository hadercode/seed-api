# 📖 Diccionario de Datos: Módulo de Gestión de Roles (`roles`)

## 1. Tabla: `roles`
**Descripción**: Almacena la definición principal de roles del sistema para el esquema RBAC. Cada rol puede estar asignado a múltiples usuarios a través de la tabla intermedia `user_roles`.

### Estructura de Campos

| Campo | Tipo de Dato | Nulo | Clave | Valor por Defecto | Descripción de Negocio |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `id` | `UUID` | No | PK | `gen_random_uuid()` | Identificador único universal del rol. |
| `code` | `VARCHAR(50)` | No | UK | N/A | Código identificador en mayúsculas (ej: `ADMIN`, `SUPERVISOR`). Debe ser único e inmutable post-creación. |
| `name` | `VARCHAR(100)` | No | No | N/A | Nombre legible y descriptivo del rol. |
| `description` | `TEXT` | Sí | No | `NULL` | Detalle o alcance de las responsabilidades asignadas al rol. |
| `is_active` | `BOOLEAN` | No | No | `true` | Indica si el rol está disponible para asignarse a nuevos usuarios (`true` = activo, `false` = inactivo). |
| `created_at` | `TIMESTAMPTZ` | No | No | `CURRENT_TIMESTAMP` | Fecha y hora exacta de creación del registro. |
| `updated_at` | `TIMESTAMPTZ` | No | No | `CURRENT_TIMESTAMP` | Fecha y hora exacta de la última actualización. |
| `deleted_at` | `TIMESTAMPTZ` | Sí | No | `NULL` | Fecha y hora del borrado lógico (*soft delete*). Si no es nulo, el rol se considera eliminado. |
| `created_by_id` | `UUID` | Sí | FK | `NULL` | Identificador del usuario que creó el rol (Referencia a `users.id`). |

---

## 2. Relaciones y Claves Foráneas

| Tabla Origen | Campo Origen | Tabla Destino | Campo Destino | Regla de Borrado | Regla de Actualización |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `roles` | `created_by_id` | `users` | `id` | `ON DELETE SET NULL` | `ON UPDATE CASCADE` |
| `user_roles` | `role_id` | `roles` | `id` | `ON DELETE CASCADE` | `ON UPDATE CASCADE` |

---

## 3. Índices de Rendimiento

| Nombre del Índice | Tipo | Campos Incluidos | Condición (Parcial) | Propósito |
| :--- | :--- | :--- | :--- | :--- |
| `idx_roles_code` | B-Tree | `code` | N/A | Garantiza unicidad y optimiza búsquedas exactas por código. |
| `idx_roles_is_active` | B-Tree | `is_active` | `WHERE deleted_at IS NULL` | Acelera filtrados en listados por estado activo/inactivo. |
| `idx_roles_deleted_at` | B-Tree | `deleted_at` | `WHERE deleted_at IS NULL` | Filtra rápidamente los roles activos excluyendo los eliminados lógicamente. |

---

## 4. Triggers y Políticas de Auditoría
- Las modificaciones sobre `roles` registran un evento en `audit_logs` a través del `AuditInterceptor` del Backend (`action = CREATE | UPDATE | DELETE`), capturando `previous_state` y `new_state`.
