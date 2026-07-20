# 🗄️ Diccionario de Datos: `seed-api` (Resource Server)

Este documento define la estructura física de la base de datos PostgreSQL en **`seed-api`**, incluyendo tipos de datos, índices de rendimiento y tablas de seguridad/auditoría.

---

## 1. Tabla `products` (Módulo de Ejemplo de Negocio)
Tabla demostrativa del módulo de negocio `Products`.

| Columna | Tipo de Dato | Modificadores | Descripción |
| :--- | :--- | :--- | :--- |
| `id` | `UUID` | `PK, DEFAULT gen_random_uuid()` | Identificador único del producto. |
| `sku` | `VARCHAR(100)` | `UNIQUE, NOT NULL` | Código único SKU del producto. |
| `name` | `VARCHAR(255)` | `NOT NULL` | Nombre comercial del producto. |
| `description` | `TEXT` | `NULLABLE` | Descripción del producto. |
| `price` | `NUMERIC(19,4)` | `NOT NULL` | Precio unitario (máxima precisión decimal). |
| `stock` | `INTEGER` | `NOT NULL, DEFAULT 0` | Cantidad disponible en inventario. |
| `is_active` | `BOOLEAN` | `NOT NULL, DEFAULT true` | Estado activo/inactivo. |
| `created_at` | `TIMESTAMPTZ` | `NOT NULL, DEFAULT CURRENT_TIMESTAMP` | Fecha de creación. |
| `updated_at` | `TIMESTAMPTZ` | `NOT NULL, DEFAULT CURRENT_TIMESTAMP` | Fecha de última modificación. |

**Índices:**
- `idx_products_sku`: B-Tree único en `sku`.
- `idx_products_is_active`: B-Tree en `is_active`.

---

## 2. Tabla `ip_access_controls` (Control de Acceso por IP)
Almacena reglas de listas blancas y listas negras dinámicas de direcciones IP.

| Columna | Tipo de Dato | Modificadores | Descripción |
| :--- | :--- | :--- | :--- |
| `id` | `UUID` | `PK, DEFAULT gen_random_uuid()` | ID de la regla. |
| `ip_address` | `VARCHAR(45)` | `UNIQUE, NOT NULL` | Dirección IPv4 o IPv6. |
| `type` | `VARCHAR(20)` | `NOT NULL` | `BLACKLIST` o `WHITELIST`. |
| `reason` | `TEXT` | `NULLABLE` | Razón o justificación del bloqueo/permiso. |
| `expires_at` | `TIMESTAMPTZ` | `NULLABLE` | Expiración opcional para bloqueos temporales. |
| `created_at` | `TIMESTAMPTZ` | `NOT NULL, DEFAULT CURRENT_TIMESTAMP` | Fecha de creación. |

---

## 3. Tabla `audit_logs` (Bitácora de Auditoría)
Almacena el registro de peticiones y mutaciones en el Resource Server.

| Columna | Tipo de Dato | Modificadores | Descripción |
| :--- | :--- | :--- | :--- |
| `id` | `UUID` | `PK, DEFAULT gen_random_uuid()` | ID único de auditoría. |
| `user_id` | `UUID` | `NULLABLE` | Identificador del usuario (extraído del JWT `sub`). |
| `action` | `VARCHAR(20)` | `NOT NULL` | Operación realizada (`CREATE`, `UPDATE`, `DELETE`). |
| `entity_name` | `VARCHAR(100)` | `NOT NULL` | Recurso afectado (ej. `products`). |
| `entity_id` | `VARCHAR(100)` | `NOT NULL` | ID del recurso afectado. |
| `previous_state` | `JSONB` | `NULLABLE` | Snapshot del objeto **antes** de mutar. |
| `new_state` | `JSONB` | `NULLABLE` | Snapshot del objeto **después** de mutar. |
| `ip_address` | `VARCHAR(45)` | `NOT NULL` | IP del cliente HTTP. |
| `created_at` | `TIMESTAMPTZ` | `NOT NULL, DEFAULT CURRENT_TIMESTAMP` | Timestamp del evento. |

**Índices:**
- `idx_audit_logs_entity`: B-Tree en `(entity_name, entity_id)`.
- `idx_audit_logs_created_at`: B-Tree en `created_at`.
