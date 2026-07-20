# 📄 Contrato de API: Módulo de Usuarios (`/api/v1/users`)

Este documento especifica los contratos REST API para el **Módulo de Gestión de Usuarios y Activación de Cuentas**.

---

## 📡 Endpoints del Módulo

### 1. Crear Usuario (`POST /api/v1/users`)
Crea un usuario inactivo (`isActive: false`), le asigna roles y genera un token de activación con expiración de 48 horas.

- **Permisos requeridos**: `users.create`
- **Request Body**:
```json
{
  "email": "juan.perez@empresa.com",
  "firstName": "Juan",
  "lastName": "Pérez",
  "roleIds": [
    "123e4567-e89b-12d3-a456-426614174000"
  ]
}
```
- **Response Body (201 Created)**:
```json
{
  "status": "success",
  "data": {
    "id": "a1b2c3d4-e5f6-7a8b-9c0d-1e2f3a4b5c6d",
    "email": "juan.perez@empresa.com",
    "firstName": "Juan",
    "lastName": "Pérez",
    "isActive": false,
    "roles": [
      {
        "id": "123e4567-e89b-12d3-a456-426614174000",
        "code": "OPERATOR",
        "name": "Operador del Sistema"
      }
    ],
    "createdAt": "2026-07-20T06:00:00.000Z",
    "activationToken": "a8f9c1...32bytesrawtoken...",
    "activationExpiresAt": "2026-07-22T06:00:00.000Z"
  }
}
```

---

### 2. Activar Cuenta (`POST /api/v1/users/activate`)
Permite al usuario activar su cuenta ingresando el token temporal recibido y estableciendo su nueva contraseña.

- **Permisos requeridos**: Ninguno (`@Public()`)
- **Request Body**:
```json
{
  "token": "a8f9c1...32bytesrawtoken...",
  "newPassword": "SecurePassword123!"
}
```
- **Response Body (200 OK)**:
```json
{
  "status": "success",
  "data": {
    "message": "Cuenta activada exitosamente."
  }
}
```

---

### 3. Reenviar Enlace de Activación (`POST /api/v1/users/:id/resend-activation`)
Regenera un token de activación válido por 48 horas si la cuenta aún no está activa.

- **Permisos requeridos**: `users.update`
- **Response Body (200 OK)**:
```json
{
  "status": "success",
  "data": {
    "userId": "a1b2c3d4-e5f6-7a8b-9c0d-1e2f3a4b5c6d",
    "email": "juan.perez@empresa.com",
    "activationToken": "b9e8d7...newrawtoken...",
    "activationExpiresAt": "2026-07-22T12:00:00.000Z"
  }
}
```

---

### 4. Listar Usuarios (`GET /api/v1/users`)
Obtiene una lista paginada de usuarios con filtros opcionales.

- **Permisos requeridos**: `users.read`
- **Query Parameters**:
  - `page` (number, default: 1)
  - `limit` (number, default: 10)
  - `search` (string, opcional, busca en email, firstName, lastName)
  - `isActive` (boolean, opcional)
  - `roleId` (UUID, opcional)
- **Response Body (200 OK)**:
```json
{
  "status": "success",
  "data": {
    "data": [
      {
        "id": "a1b2c3d4-e5f6-7a8b-9c0d-1e2f3a4b5c6d",
        "email": "juan.perez@empresa.com",
        "firstName": "Juan",
        "lastName": "Pérez",
        "isActive": true,
        "isSuperAdmin": false,
        "roles": [
          {
            "id": "123e4567-e89b-12d3-a456-426614174000",
            "code": "OPERATOR",
            "name": "Operador del Sistema"
          }
        ]
      }
    ],
    "total": 1,
    "page": 1,
    "limit": 10,
    "totalPages": 1
  }
}
```

---

### 5. Obtener Detalle de Usuario (`GET /api/v1/users/:id`)

- **Permisos requeridos**: `users.read`
- **Response Body (200 OK)**:
```json
{
  "status": "success",
  "data": {
    "id": "a1b2c3d4-e5f6-7a8b-9c0d-1e2f3a4b5c6d",
    "email": "juan.perez@empresa.com",
    "firstName": "Juan",
    "lastName": "Pérez",
    "isActive": true,
    "isSuperAdmin": false,
    "roles": [...]
  }
}
```

---

### 6. Actualizar Usuario (`PUT /api/v1/users/:id`)

- **Permisos requeridos**: `users.update`
- **Request Body**:
```json
{
  "firstName": "Juan Carlos",
  "lastName": "Pérez Gomez",
  "roleIds": ["123e4567-e89b-12d3-a456-426614174000"]
}
```
- **Response Body (200 OK)**:
```json
{
  "status": "success",
  "data": {
    "id": "a1b2c3d4-e5f6-7a8b-9c0d-1e2f3a4b5c6d",
    "firstName": "Juan Carlos",
    "lastName": "Pérez Gomez"
  }
}
```

---

### 7. Eliminar Usuario (`DELETE /api/v1/users/:id`)

- **Permisos requeridos**: `users.delete`
- **Response Body (200 OK)**:
```json
{
  "status": "success",
  "data": {
    "message": "Usuario eliminado exitosamente."
  }
}
```

---

### 8. Sobrescribir Permisos de Usuarios (Individual o Masivo)
- **Método**: `PUT`
- **Ruta**: `/api/v1/users/permissions`
- **Permiso Requerido**: `users.update`
- **Request Body**:
```json
{
  "userIds": ["a1b2c3d4-e5f6-7a8b-9c0d-1e2f3a4b5c6d"],
  "grantPermissions": ["users.create"],
  "grantModules": ["reports"],
  "denyPermissions": ["users.delete"],
  "denyModules": ["audit"],
  "resetPermissions": ["users.update"],
  "resetModules": ["roles"]
}
```

#### Response Exitoso (200 OK)
```json
{
  "status": "success",
  "data": {
    "message": "Sobrescrituras de permisos aplicadas exitosamente a 1 usuario(s)."
  }
}
```
