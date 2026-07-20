# 📄 Contrato de API: Catálogo de Permisos (`/api/v1/permissions`)

Este documento especifica el contrato REST API para consultar el catálogo de permisos disponibles en el sistema, agrupados por módulo.

---

## 🔒 Seguridad y Autenticación
- **Headers Obligatorios**:
  - `Authorization: Bearer <token_jwt>`
  - `Content-Type: application/json`

---

## 📡 Endpoints

### 1. Listar Catálogo de Permisos (Agrupados por Módulo)
- **Método**: `GET`
- **Ruta**: `/api/v1/permissions`
- **Permiso Requerido**: `roles.read` o `users.read` (Debe poder leerse al asignar permisos)

#### Response Exitoso (200 OK)
```json
{
  "status": "success",
  "data": {
    "core": [
      {
        "id": "11111111-1111-1111-1111-111111111111",
        "code": "users.create",
        "description": "Permite crear nuevos usuarios"
      },
      {
        "id": "22222222-2222-2222-2222-222222222222",
        "code": "roles.update",
        "description": "Permite actualizar información de roles"
      }
    ],
    "reports": [
      {
        "id": "33333333-3333-3333-3333-333333333333",
        "code": "reports.export",
        "description": "Permite exportar reportes en Excel/PDF"
      }
    ]
  }
}
```

## 🛑 Respuestas de Error Comunes

| Código HTTP | Estatus JSend | Mensaje de Ejemplo |
| :--- | :--- | :--- |
| `401 Unauthorized` | `fail` | `"Token de acceso no proporcionado o inválido"` |
| `403 Forbidden` | `fail` | `"No tienes permisos suficientes para realizar esta acción"` |
