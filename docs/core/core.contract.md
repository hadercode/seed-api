# 📄 Contrato de API REST: Módulo Core (`src/core`)

Este documento define la especificación OpenAPI / REST del módulo `core` (Autenticación, RBAC, Auditorías y Recuperación de Contraseñas).

---

## 🔑 1. Autenticación (POST `/api/v1/auth/login`)
Public Endpoint. Valida las credenciales del usuario y retorna los tokens JWT firmados con RS256.

- **Método:** `POST`
- **Ruta:** `/api/v1/auth/login`
- **Headers:**
  - `Content-Type: application/json`

### Body (Request):
```json
{
  "email": "admin@example.com",
  "password": "Password123!"
}
```

### Respuesta Éxito (200 OK):
```json
{
  "status": "success",
  "data": {
    "accessToken": "eyJhbGciOiJSUzI1NiIs...",
    "refreshToken": "eyJhbGciOiJSUzI1NiIs...",
    "user": {
      "id": "a3bb189e-8bf9-38b4-982c-49723019e123",
      "email": "admin@example.com",
      "firstName": "Admin",
      "lastName": "User",
      "isSuperAdmin": true,
      "roles": ["seller","admin"]
    }
  },
  "message": "Inicio de sesión exitoso"
}
```

### Respuesta Error (401 Unauthorized):
```json
{
  "status": "fail",
  "message": "Credenciales inválidas o cuenta inactiva"
}
```

---

## 📧 2. Solicitud de Recuperación de Contraseña (POST `/api/v1/auth/forgot-password`)
Public Endpoint. Genera un token hash único con caducidad para restablecer contraseña.

- **Método:** `POST`
- **Ruta:** `/api/v1/auth/forgot-password`

### Body (Request):
```json
{
  "email": "usuario@empresa.com"
}
```

### Respuesta Éxito (200 OK):
```json
{
  "status": "success",
  "data": {
    "resetTokenDemo": "a7b3c2d4-..."
  },
  "message": "Si el correo electrónico existe en nuestro sistema, se ha enviado un enlace de recuperación."
}
```

---

## 🔐 3. Restablecimiento de Contraseña (POST `/api/v1/auth/reset-password`)
Public Endpoint. Recibe el token y la nueva contraseña para actualizar el hash.

- **Método:** `POST`
- **Ruta:** `/api/v1/auth/reset-password`

### Body (Request):
```json
{
  "token": "a7b3c2d4-...",
  "newPassword": "NuevaPassword123!"
}
```

### Respuesta Éxito (200 OK):
```json
{
  "status": "success",
  "data": null,
  "message": "Contraseña actualizada exitosamente"
}
```

---

## 👤 4. Consultar Perfil Autenticado (GET `/api/v1/auth/me`)
Protected Endpoint (Requiere `Bearer <token>`).

- **Método:** `GET`
- **Ruta:** `/api/v1/auth/me`
- **Headers:**
  - `Authorization: Bearer <accessToken>`

### Respuesta Éxito (200 OK):
```json
{
  "status": "success",
  "data": {
    "sub": "a3bb189e-8bf9-38b4-982c-49723019e123",
    "email": "admin@example.com",
    "isSuperAdmin": true,
    "type": "access"
  },
  "message": "Perfil obtenido exitosamente"
}
```
