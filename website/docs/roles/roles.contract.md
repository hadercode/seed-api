# 📄 Contrato de API: Módulo de Gestión de Roles (`/api/v1/roles`)

Este documento define la especificación formal de los endpoints expuestos para la administración de roles bajo el estándar **JSend** (`status: "success" | "fail" | "error"`).

---

## 🔒 Seguridad y Autenticación
- **Headers Obligatorios**:
  - `Authorization: Bearer <token_jwt>` (Requerido en todos los endpoints).
  - `Content-Type: application/json`

---

## 📡 Endpoints

### 1. Listar Roles (Paginado)
- **Método**: `GET`
- **Ruta**: `/api/v1/roles`
- **Permiso Requerido**: `roles.read`
- **Query Parameters**:
  - `page` (number, opcional, por defecto `1`): Número de página.
  - `limit` (number, opcional, por defecto `10`): Elementos por página.
  - `search` (string, opcional): Filtro por código o nombre del rol.
  - `isActive` (boolean, opcional): Filtro por estado activo (`true`) o inactivo (`false`).

#### Response Exitoso (200 OK)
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

---

### 2. Obtener Detalle de Rol
- **Método**: `GET`
- **Ruta**: `/api/v1/roles/:id`
- **Permiso Requerido**: `roles.read`
- **Path Parameters**:
  - `id` (UUID, requerido): Identificador del rol.

#### Response Exitoso (200 OK)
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

---

### 3. Crear Nuevo Rol
- **Método**: `POST`
- **Ruta**: `/api/v1/roles`
- **Permiso Requerido**: `roles.create`
- **Request Body**:
```json
{
  "code": "AUDITOR",
  "name": "Auditor de Operaciones",
  "description": "Acceso de solo lectura para reportes e inspecciones"
}
```

#### Response Exitoso (201 Created)
```json
{
  "status": "success",
  "data": {
    "id": "f1e2d3c4-b5a6-7890-1234-56789abcdef0",
    "code": "AUDITOR",
    "name": "Auditor de Operaciones",
    "description": "Acceso de solo lectura para reportes e inspecciones",
    "isActive": true,
    "usersCount": 0,
    "createdAt": "2026-07-20T11:00:00.000Z",
    "updatedAt": "2026-07-20T11:00:00.000Z"
  }
}
```

---

### 4. Editar Rol
- **Método**: `PUT`
- **Ruta**: `/api/v1/roles/:id`
- **Permiso Requerido**: `roles.update`
- **Request Body**:
```json
{
  "name": "Auditor Senior de Operaciones",
  "description": "Acceso de solo lectura para auditorías internas y externas"
}
```

#### Response Exitoso (200 OK)
```json
{
  "status": "success",
  "data": {
    "id": "f1e2d3c4-b5a6-7890-1234-56789abcdef0",
    "code": "AUDITOR",
    "name": "Auditor Senior de Operaciones",
    "description": "Acceso de solo lectura para auditorías internas y externas",
    "isActive": true,
    "usersCount": 0,
    "createdAt": "2026-07-20T11:00:00.000Z",
    "updatedAt": "2026-07-20T11:30:00.000Z"
  }
}
```

---

### 5. Activar / Desactivar Rol
- **Método**: `PATCH`
- **Ruta**: `/api/v1/roles/:id/status`
- **Permiso Requerido**: `roles.update`
- **Request Body**:
```json
{
  "isActive": false
}
```

#### Response Exitoso (200 OK)
```json
{
  "status": "success",
  "data": {
    "id": "f1e2d3c4-b5a6-7890-1234-56789abcdef0",
    "code": "AUDITOR",
    "name": "Auditor Senior de Operaciones",
    "description": "Acceso de solo lectura para auditorías internas y externas",
    "isActive": false,
    "message": "El estado del rol ha sido actualizado a inactivo."
  }
}
```

---

### 6. Eliminar Rol
- **Método**: `DELETE`
- **Ruta**: `/api/v1/roles/:id`
- **Permiso Requerido**: `roles.delete`

#### Response Exitoso (200 OK)
```json
{
  "status": "success",
  "data": {
    "message": "Rol eliminado exitosamente."
  }
}
```

---

### 7. Asignar Permisos a Roles (Individual o Masivo)
- **Método**: `PUT`
- **Ruta**: `/api/v1/roles/permissions`
- **Permiso Requerido**: `roles.update`
- **Request Body**:
```json
{
  "roleIds": ["c7a8b9d0-1234-4567-89ab-cdef01234567"],
  "permissions": ["users.create", "users.update"],
  "modules": ["roles"]
}
```
- *Nota:* Reemplaza completamente los permisos actuales del rol por la unión de los códigos especificados en `permissions` y todos los pertenecientes a los módulos en `modules`.

#### Response Exitoso (200 OK)
```json
{
  "status": "success",
  "data": {
    "message": "Permisos asignados exitosamente a 1 rol(es)."
  }
}
```

---

## 🛑 Respuestas de Error Comunes

| Código HTTP | Estatus JSend | Mensaje de Ejemplo |
| :--- | :--- | :--- |
| `400 Bad Request` | `fail` | `"El código del rol es requerido"` |
| `401 Unauthorized` | `fail` | `"Token de acceso no proporcionado o inválido"` |
| `403 Forbidden` | `fail` | `"No tienes permisos suficientes para realizar esta acción"` |
| `404 Not Found` | `fail` | `"El rol solicitado no fue encontrado."` |
| `409 Conflict` | `fail` | `"El código de rol 'AUDITOR' ya se encuentra registrado."` |
| `409 Conflict` | `fail` | `"No se puede eliminar el rol porque está asignado a 3 usuario(s). Desasigne el rol de los usuarios antes de eliminarlo."` |
