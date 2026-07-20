# 🏛️ Documentación de Arquitectura: Módulo Core (`src/core`) - Resource Server

Este documento detalla el funcionamiento técnico, decisiones de diseño y patrones arquitectónicos aplicados en el módulo `core` de **`seed-api`**, construido bajo **Domain-Driven Design (DDD)** y **Clean Architecture** en NestJS actuando como un **Resource Server (Consumidor RS256)**.

---

## 1. Visión General de la Arquitectura DDD

El módulo `core` abstrae los aspectos transversales de seguridad, auditoría y transporte HTTP desacoplados de los módulos de negocio (`modules/`):

```mermaid
graph TD
    subgraph Presentation [Capa de Presentación]
        ProductsController[ProductsController & Business Controllers]
    end

    subgraph Infrastructure [Capa de Infraestructura]
        JwtService[JwtAsymmetricService RS256]
        JwtGuard[JwtAuthGuard]
        RbacGuard[RbacGuard Stateless]
        IpGuard[IpFilterGuard]
        AuditInterceptor[AuditInterceptor]
        JSendInterceptor[JSendInterceptor]
    end

    subgraph Application [Capa de Aplicación]
        BusinessUseCases[GetProducts, CreateProduct UseCases]
        RecordAuditUC[RecordAuditLogUseCase]
    end

    subgraph Domain [Capa de Dominio]
        BusinessEntities[Product, AuditLog]
        Exceptions[DomainException, UnauthorizedDomainException]
        RepoContracts[IProductRepository, IAuditLogRepository]
    end

    ProductsController --> Application
    Application --> Domain
    Infrastructure ..|> RepoContracts
    Infrastructure --> Application
```

### Principios Fundamentales
1. **Regla de Dependencia**: Las capas externas (`infrastructure`, `presentation`) dependen de las internas (`application`, `domain`), nunca al revés.
2. **Desacoplamiento de Identidad**: `seed-api` no administra usuarios ni credenciales. Confía en la firma criptográfica RS256 emitida por el `identity-service`.

---

## 2. Autenticación Asimétrica JWT (RS256)

El sistema utiliza **RS256** (criptografía asimétrica de clave pública/privada):

```text
[ Identity Service (IdP) ] ---- (Firma con Clave Privada RS256) ----> Token JWT
                                                                         |
[ seed-api (Resource Server) ] <--- (Verifica con Clave Pública RS256) --+
```

### Operación en `seed-api`:
- **Solo Clave Pública (`JWT_PUBLIC_KEY`)**: `seed-api` únicamente lee la clave pública. No posee la clave privada.
- **Verificación Distribuida (Latencia 0)**: `JwtAuthGuard` decodifica y verifica la firma en memoria sin consultar bases de datos.

---

## 3. Control de Acceso Apátrida (Stateless RBAC)

El control de acceso opera mediante el decorador `@RequirePermissions(...)` y el guard `RbacGuard`.

### Ejemplo de Uso en Controlador de Negocio:
```typescript
@Get()
@RequirePermissions('products:read')
async getProducts() {
  return this.getProductsUseCase.execute();
}
```

### Lógica Apátrida del `RbacGuard`:
1. Comprueba si la ruta es pública (`@Public()`).
2. Verifica si el `request.user` tiene la bandera `isSuperAdmin === true` (bypass global).
3. Resuelve los permisos requeridos del decorador `@RequirePermissions()`.
4. Evalúa en memoria si la propiedad `permissions: string[]` contenida dentro del payload del JWT incluye los permisos necesarios.

---

## 4. Auditoría Avanzada de Mutaciones (`AuditInterceptor`)

El `AuditInterceptor` actúa de forma global interceptando peticiones mutacionales (`POST`, `PUT`, `PATCH`, `DELETE`).

| Acción | Método HTTP | Información Capturada |
| :--- | :--- | :--- |
| **`CREATE`** | `POST` | Payload de entrada y nuevo recurso producido. |
| **`UPDATE`** | `PUT` / `PATCH` | **`previous_state`** vs **`new_state`** (diferencias de entidad). |
| **`DELETE`** | `DELETE` | Snapshot del recurso antes de ser eliminado. |

---

## 5. Respuestas Estandarizadas (Helper `Responses` & JSend)

Todas las respuestas se ajustan al estándar **JSend**:

```json
{
  "status": "success",
  "data": {
    "id": "prod-123",
    "name": "Laptop Pro"
  },
  "message": "Product retrieved successfully"
}
```
