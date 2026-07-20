# 📋 Especificación Técnica del Módulo Core (`src/core`) - Resource Server

## 🎯 Objetivo y Alcance
Establecer el módulo `core` de **`seed-api`** bajo los principios de **Domain-Driven Design (DDD)** y **Clean Architecture** en NestJS. Este módulo centraliza los pilares transversales para la construcción de microservicios de negocio:

1. **Verificación de Autenticación Asimétrica (JWT RS256)**: Operación en modo Resource Server (Consumidor) leyendo la Clave Pública (`JWT_PUBLIC_KEY`).
2. **Control de Acceso Apátrida (Stateless RBAC)**: Verificación de permisos granulares en memoria mediante `RbacGuard` y el decorador `@RequirePermissions()`, analizando los *claims* del JWT (`permissions: string[]`).
3. **Auditoría Avanzada de Mutaciones (`AuditInterceptor`)**:
   - **`CREATE`**: Registra el nuevo objeto producido.
   - **`UPDATE`**: Registra el estado **anterior (`previous_state`)** vs estado **nuevo (`new_state`)** para trazabilidad de cambios.
   - **`DELETE`**: Captura el snapshot del objeto antes de su eliminación.
4. **Seguridad y Protección Perimetral**: Listas de control de acceso por IP (`IpFilterGuard`, `IpSecurityService`) y limitador de tasa de peticiones (`ThrottlerGuard`).
5. **Formato Unificado de Respuestas JSend**: `JSendResponseInterceptor`, `GlobalExceptionFilter` y el helper `Responses`.

---

## 🗄️ Modelo de Datos Lógico (PostgreSQL)

```mermaid
erDiagram
    PRODUCTS {
        uuid id PK
        string sku UK
        string name
        string description
        decimal price
        integer stock
        boolean is_active
        timestamp created_at
        timestamp updated_at
    }

    IP_ACCESS_CONTROLS {
        uuid id PK
        string ip_address UK
        string type "BLACKLIST | WHITELIST"
        string reason
        timestamp expires_at
        timestamp created_at
    }

    AUDIT_LOGS {
        uuid id PK
        uuid user_id
        string action "CREATE | UPDATE | DELETE"
        string entity_name
        string entity_id
        jsonb previous_state
        jsonb new_state
        jsonb payload
        string ip_address
        string user_agent
        timestamp created_at
    }
```

---

## 🏗️ Estructura de Directorios DDD (`src/`)

```text
src/
├── core/                                   # Núcleo Transversal del Sistema
│   ├── domain/                            # Dominio Base
│   │   ├── entities/
│   │   │   └── audit-log.entity.ts
│   │   ├── repositories/
│   │   │   └── audit-log.repository.contract.ts
│   │   └── exceptions/
│   │       └── domain.exception.ts
│   │
│   ├── application/                       # Casos de Uso del Core
│   │   └── audit/
│   │       └── record-audit-log.use-case.ts
│   │
│   └── infrastructure/                    # Infraestructura y Seguridad
│       ├── auth/
│       │   ├── jwt/
│       │   │   └── jwt-asymmetric.service.ts   # Verificador RS256 (JWT_PUBLIC_KEY)
│       │   ├── guards/
│       │   │   ├── jwt-auth.guard.ts           # Guard de Autenticación
│       │   │   └── rbac.guard.ts               # Guard de Autorización Apátrida
│       │   └── decorators/
│       │       ├── current-user.decorator.ts
│       │       ├── require-permissions.decorator.ts
│       │       └── public.decorator.ts
│       ├── security/
│       │   ├── guards/
│       │   │   └── ip-filter.guard.ts
│       │   └── services/
│       │       └── ip-security.service.ts
│       ├── audit/
│       │   └── interceptors/
│       │       └── audit.interceptor.ts
│       └── http/
│           ├── interceptors/
│           │   └── jsend-response.interceptor.ts
│           ├── filters/
│           │   └── global-exception.filter.ts
│           └── helpers/
│               └── responses.helper.ts
│
└── modules/                               # Módulos de Negocio Extensibles
    └── products/                          # Módulo de Ejemplo de Negocio
        ├── domain/                        # Product entity e IProductRepository
        ├── application/                   # GetProducts & CreateProduct UseCases
        ├── infrastructure/                # ProductOrmEntity & TypeORM Repository
        └── presentation/                  # ProductsController & CreateProductDto
```

---

## 📡 Contratos de REST API

### 1. Listar Productos
- **GET** `/api/v1/products`
- **Headers**: `Authorization: Bearer <accessToken>`
- **Response Body (200 OK)**:
```json
{
  "status": "success",
  "data": [
    {
      "id": "e4a19b88-12ab-4c91-b32e-123456789abc",
      "sku": "PROD-001",
      "name": "Laptop Pro 15",
      "price": 1299.99,
      "stock": 25,
      "isActive": true
    }
  ],
  "message": "Products list retrieved successfully"
}
```

### 2. Crear Producto
- **POST** `/api/v1/products`
- **Headers**: `Authorization: Bearer <accessToken>`
- **Request Body**:
```json
{
  "sku": "PROD-002",
  "name": "Monitor 4K 27",
  "description": "Monitor de ultra alta definición",
  "price": 499.50,
  "stock": 15
}
```
- **Response Body (201 Created)**:
```json
{
  "status": "success",
  "data": {
    "id": "f5b20c99-23bc-5d02-c43f-234567890def",
    "sku": "PROD-002",
    "name": "Monitor 4K 27",
    "price": 499.50,
    "stock": 15,
    "isActive": true
  },
  "message": "Product created successfully"
}
```

---

## 🛑 Escenarios de Fallo y Manejo de Errores (Edge Cases)

| Escenario | Causa Raíz | Respuesta Esperada |
| :--- | :--- | :--- |
| **Token Inválido / Modificado** | Firma RS256 no coincide con `JWT_PUBLIC_KEY` o el token expiró | `401 Unauthorized`: `{ "status": "fail", "data": { "message": "Token de autenticación inválido, alterado o expirado" } }` |
| **Permisos Insuficientes en RBAC** | El payload del JWT no contiene el permiso requerido en `@RequirePermissions()` | `403 Forbidden`: `{ "status": "fail", "data": { "message": "Acceso denegado. No posee los permisos requeridos para esta acción" } }` |
| **IP Restringida** | La dirección IP se encuentra registrada en la `BLACKLIST` | `403 Forbidden`: `{ "status": "fail", "data": { "message": "Acceso denegado por políticas de IP" } }` |
| **Exceso de Tasa de Peticiones** | El cliente supera las 60 peticiones por minuto | `429 Too Many Requests`: `{ "status": "fail", "data": { "message": "ThrottlerException: Too Many Requests" } }` |
