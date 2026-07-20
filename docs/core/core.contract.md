# 📄 Contrato de API REST: `seed-api` (Resource Server)

Este documento especifica los contratos REST de **`seed-api`** (Demostración de Módulo de Negocio `Products` y Endpoints de Salud).

---

## 🛍️ 1. Listar Productos (`GET /api/v1/products`)
Protected Endpoint. Requiere el permiso `products:read` en el token JWT RS256.

- **Método:** `GET`
- **Ruta:** `/api/v1/products`
- **Headers:**
  - `Authorization: Bearer <accessToken>`

### Respuesta Éxito (200 OK):
```json
{
  "status": "success",
  "data": [
    {
      "id": "e4a19b88-12ab-4c91-b32e-123456789abc",
      "sku": "PROD-001",
      "name": "Laptop Pro 15",
      "description": "Laptop de alto rendimiento",
      "price": 1299.99,
      "stock": 25,
      "isActive": true,
      "createdAt": "2026-07-20T10:00:00.000Z",
      "updatedAt": "2026-07-20T10:00:00.000Z"
    }
  ],
  "message": "Products list retrieved successfully"
}
```

### Respuesta Error (401 Unauthorized):
```json
{
  "status": "fail",
  "data": {
    "message": "Token de autenticación no encontrado"
  }
}
```

### Respuesta Error (403 Forbidden):
```json
{
  "status": "fail",
  "data": {
    "message": "Acceso denegado. No posee los permisos requeridos para esta acción"
  }
}
```

---

## ➕ 2. Crear Producto (`POST /api/v1/products`)
Protected Endpoint. Requiere el permiso `products:create` en el token JWT RS256.

- **Método:** `POST`
- **Ruta:** `/api/v1/products`
- **Headers:**
  - `Authorization: Bearer <accessToken>`
  - `Content-Type: application/json`

### Body (Request):
```json
{
  "sku": "PROD-002",
  "name": "Monitor 4K 27",
  "description": "Monitor de ultra alta definición",
  "price": 499.50,
  "stock": 15
}
```

### Respuesta Éxito (201 Created):
```json
{
  "status": "success",
  "data": {
    "id": "f5b20c99-23bc-5d02-c43f-234567890def",
    "sku": "PROD-002",
    "name": "Monitor 4K 27",
    "description": "Monitor de ultra alta definición",
    "price": 499.50,
    "stock": 15,
    "isActive": true,
    "createdAt": "2026-07-20T12:00:00.000Z",
    "updatedAt": "2026-07-20T12:00:00.000Z"
  },
  "message": "Product created successfully"
}
```
