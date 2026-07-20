# 📋 Especificación Técnica del Módulo de Gestión de Roles (`docs/roles`)

## 1. Descripción General y Objetivos
El Módulo de Gestión de Roles administra la definición de roles dentro del sistema RBAC (Role-Based Access Control). Permite a los administradores crear nuevos roles, listar los roles existentes con conteo de usuarios asignados, actualizar su información básica, activar/desactivar roles para controlar su disponibilidad y eliminar roles (exclusivamente si no tienen usuarios asociados).

> **Nota respecto al Duplicado/Copiado de Roles:** El requerimiento de duplicación/copiado de roles está fuertemente ligado a la matriz de permisos asociados. Se especifica formalmente que la funcionalidad de duplicado se abordará en la siguiente fase junto a la gestión granular de permisos por rol.

---

## 2. Requisitos Funcionales y Flujos de Lógica

### RF-01: Crear Rol
- **Campos**: `code` (string único, mayúsculas, sin espacios, ej: `STORE_MANAGER`), `name` (string), `description` (opcional).
- **Validaciones**:
  - `code` debe ser único e inmutable una vez creado.
  - Se asigna `is_active = true` por defecto.
  - Registra el `created_by_id` con el ID del usuario autenticado que realiza la creación.

### RF-02: Listar Roles
- Soporta paginación (`page`, `limit`), búsqueda por texto (`search` en `code` y `name`) y filtro opcional por estado (`is_active`).
- Retorna para cada rol su metadato y un campo computado `users_count` que indica cuántos usuarios tienen asignado dicho rol.

### RF-03: Editar Rol
- Permite modificar `name` y `description`.
- El campo `code` permanece inmutable para evitar romper autorizaciones en código/guardias.

### RF-04: Activar / Desactivar Rol (Toggle Status)
- Permite alternar la bandera `is_active` (`PATCH /api/v1/roles/:id/status`).
- Si un rol está desactivado (`is_active = false`), no puede ser asignado a nuevos usuarios.

### RF-05: Eliminar Rol
- Permite eliminar un rol (marcado lógico `deleted_at`).
- **Restricción Crítica**: Solo se permite la eliminación si el conteo de usuarios asociados (`user_roles`) es **igual a 0**. Si el rol tiene 1 o más usuarios asignados, la operación es rechazada con un error HTTP 409 Conflict.

---

## 3. Modelo de Datos (Script SQL Limpio)

```sql
-- Actualización del esquema físico para la tabla roles (PostgreSQL 14+)
CREATE TABLE IF NOT EXISTS roles (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    code VARCHAR(50) NOT NULL UNIQUE,
    name VARCHAR(100) NOT NULL,
    description TEXT NULL,
    is_active BOOLEAN NOT NULL DEFAULT true,
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    deleted_at TIMESTAMPTZ NULL,
    created_by_id UUID NULL REFERENCES users(id) ON DELETE SET NULL
);

CREATE INDEX IF NOT EXISTS idx_roles_code ON roles(code);
CREATE INDEX IF NOT EXISTS idx_roles_is_active ON roles(is_active) WHERE deleted_at IS NULL;
CREATE INDEX IF NOT EXISTS idx_roles_deleted_at ON roles(deleted_at) WHERE deleted_at IS NULL;
```

---

## 4. Contratos de API (Endpoints con Request/Response JSON)

### 1. Listar Roles
- **GET** `/api/v1/roles`
- **Query Params**: `page=1`, `limit=10`, `search=ADMIN`, `is_active=true`
- **Headers**: `Authorization: Bearer <token>`
- **Response Body (200 OK)**:
```json
{
  "status": "success",
  "data": {
    "items": [
      {
        "id": "c7a8b9d0-1234-4567-89ab-cdef01234567",
        "code": "ADMIN",
        "name": "Administrador del Sistema",
        "description": "Acceso total a la plataforma",
        "isActive": true,
        "usersCount": 3,
        "createdAt": "2026-07-20T10:00:00.000Z",
        "updatedAt": "2026-07-20T10:00:00.000Z"
      }
    ],
    "meta": {
      "total": 1,
      "page": 1,
      "limit": 10,
      "totalPages": 1
    }
  }
}
```

### 2. Obtener Rol por ID
- **GET** `/api/v1/roles/:id`
- **Response Body (200 OK)**:
```json
{
  "status": "success",
  "data": {
    "id": "c7a8b9d0-1234-4567-89ab-cdef01234567",
    "code": "ADMIN",
    "name": "Administrador del Sistema",
    "description": "Acceso total a la plataforma",
    "isActive": true,
    "usersCount": 3,
    "createdAt": "2026-07-20T10:00:00.000Z",
    "updatedAt": "2026-07-20T10:00:00.000Z"
  }
}
```

### 3. Crear Rol
- **POST** `/api/v1/roles`
- **Request Body**:
```json
{
  "code": "AUDITOR",
  "name": "Auditor de Operaciones",
  "description": "Rol de solo lectura para reportes e inspecciones"
}
```
- **Response Body (201 Created)**:
```json
{
  "status": "success",
  "data": {
    "id": "f1e2d3c4-b5a6-7890-1234-56789abcdef0",
    "code": "AUDITOR",
    "name": "Auditor de Operaciones",
    "description": "Rol de solo lectura para reportes e inspecciones",
    "isActive": true,
    "usersCount": 0,
    "createdAt": "2026-07-20T11:00:00.000Z",
    "updatedAt": "2026-07-20T11:00:00.000Z"
  }
}
```

### 4. Editar Rol
- **PUT** `/api/v1/roles/:id`
- **Request Body**:
```json
{
  "name": "Auditor Senior de Operaciones",
  "description": "Rol de solo lectura para auditorías externas e internas"
}
```
- **Response Body (200 OK)**:
```json
{
  "status": "success",
  "data": {
    "id": "f1e2d3c4-b5a6-7890-1234-56789abcdef0",
    "code": "AUDITOR",
    "name": "Auditor Senior de Operaciones",
    "description": "Rol de solo lectura para auditorías externas e internas",
    "isActive": true,
    "usersCount": 0,
    "createdAt": "2026-07-20T11:00:00.000Z",
    "updatedAt": "2026-07-20T11:30:00.000Z"
  }
}
```

### 5. Activar / Desactivar Rol
- **PATCH** `/api/v1/roles/:id/status`
- **Request Body**:
```json
{
  "isActive": false
}
```
- **Response Body (200 OK)**:
```json
{
  "status": "success",
  "data": {
    "id": "f1e2d3c4-b5a6-7890-1234-56789abcdef0",
    "code": "AUDITOR",
    "isActive": false,
    "message": "El estado del rol ha sido actualizado a inactivo."
  }
}
```

### 6. Eliminar Rol
- **DELETE** `/api/v1/roles/:id`
- **Response Body (200 OK)**:
```json
{
  "status": "success",
  "data": {
    "message": "Rol eliminado exitosamente."
  }
}
```

---

## 5. Casos de Esquina y Manejo de Errores

| Escenario | Causa Raíz | Respuesta JSON | HTTP Status |
| :--- | :--- | :--- | :--- |
| **Código de Rol Duplicado** | Intentar crear un rol cuyo `code` ya existe en la base de datos (ej: `ADMIN`). | `{ "status": "fail", "message": "El código de rol 'ADMIN' ya se encuentra registrado." }` | `409 Conflict` |
| **Eliminación de Rol Asignado a Usuarios** | Intentar eliminar un rol que posee 1 o más usuarios asociados en `user_roles`. | `{ "status": "fail", "message": "No se puede eliminar el rol porque está asignado a 3 usuario(s). Desasigne el rol de los usuarios antes de eliminarlo." }` | `409 Conflict` |
| **Rol No Encontrado** | Intentar consultar, actualizar o eliminar un ID de rol inexistente o eliminado previamente. | `{ "status": "fail", "message": "El rol solicitado no fue encontrado." }` | `404 Not Found` |
| **Intento de Modificar Código de Rol** | Enviar el campo `code` en el cuerpo del payload de edición `PUT /api/v1/roles/:id`. | Se ignora el campo `code` en la edición y se mantiene el código original inmutable. | `200 OK` (con advertencia o sanitización) |

---

## 6. Diseños de Interfaz (Mockups ASCII)

### Mockup 1: Listado de Roles (Vista Principal)
```text
+---------------------------------------------------------------------------------------+
|                                    GESTIÓN DE ROLES                                   |
+---------------------------------------------------------------------------------------+
|  [ Buscar por nombre o código... ]   [ Estado: Todos v ]          [ + CREAR NUEVO ROL ] |
+---------------------------------------------------------------------------------------+
| CÓDIGO      | NOMBRE                     | USUARIOS | ESTADO    | ACCIONES            |
+-------------+----------------------------+----------+-----------+---------------------+
| ADMIN       | Administrador del Sistema  |    3     | [Activo]  | [Editar] [Inactivar]|
| SUPERVISOR  | Supervisor de Operaciones  |    12    | [Activo]  | [Editar] [Inactivar]|
| AUDITOR     | Auditor de Operaciones     |    0     | [Inactivo]| [Editar] [Activar]  |
|             |                            |          |           | [Eliminar]          |
+-------------+----------------------------+----------+-----------+---------------------+
| Mostrando 1-3 de 3 roles                                   [< Anterior]  [Siguiente >] |
+---------------------------------------------------------------------------------------+
```

### Mockup 2: Modal Crear / Editar Rol
```text
+-----------------------------------------------------------------------+
|                         [ CREAR NUEVO ROL ]                       [X] |
+-----------------------------------------------------------------------+
|                                                                       |
|   Código del Rol: (Obligatorio, inmutable post-creación)              |
|   [ STORE_MANAGER                                                 ]   |
|   * Ej: STORE_MANAGER, OPERATOR_L1                                    |
|                                                                       |
|   Nombre del Rol: (Obligatorio)                                       |
|   [ Gerente de Tienda                                             ]   |
|                                                                       |
|   Descripción: (Opcional)                                             |
|   [ Encargado del control de inventario y caja de sucursal.       ]   |
|   [                                                               ]   |
|                                                                       |
|                                  [ Cancelar ]  [ GUARDAR ROL ]        |
+-----------------------------------------------------------------------+
```

### Mockup 3: Modal Confirmar Eliminación de Rol
```text
+-----------------------------------------------------------------------+
|                     CONFIRMAR ELIMINACIÓN DE ROL                  [X] |
+-----------------------------------------------------------------------+
|                                                                       |
|   ⚠️ ¿Está seguro que desea eliminar el rol "Auditor de Operaciones"?  |
|                                                                       |
|   Esta acción realizará un borrado lógico del sistema.                |
|   Verificación: 0 usuarios asignados a este rol.                      |
|                                                                       |
|                                  [ Cancelar ]  [ SÍ, ELIMINAR ]       |
+-----------------------------------------------------------------------+
```
