# 🛡️ Reporte de Riesgos Obligatorio (QA Assurance)

**Módulo Auditado:** `src/core` & `src/modules/products` (`seed-api` Resource Server RS256)  
**Estado de la Suite de Pruebas:** ✅ 9/9 Test Suites Pasadas (25/25 Pruebas Unitarias Ejecutadas con Éxito).

---

## 1. 🎯 Critical Path (Camino Crítico de la Aplicación)

El camino crítico abarca el flujo completo desde la verificación del JWT asimétrico hasta la autorización apátrida de permisos y el registro inmutable de auditoría:

```mermaid
sequenceDiagram
    autonumber
    actor Cliente
    participant Guard as JwtAuthGuard & RbacGuard
    participant Interceptor as AuditInterceptor
    participant App as ProductsController / UseCase
    participant Repo as AuditLogRepository

    Cliente->>Guard: HTTP Request + Bearer JWT RS256
    Note over Guard: Valida firma asimétrica y permisos @RequirePermissions en memoria
    Guard-->>Interceptor: Permite paso
    Interceptor->>Interceptor: Captura estado previo (UPDATE / DELETE)
    Interceptor->>App: Invoca Handler de Negocio
    App-->>Interceptor: Retorna respuesta de negocio
    Interceptor->>Repo: Persiste AuditLog (Background non-blocking)
    Interceptor-->>Cliente: Retorna JSend Response { status: "success", data }
```

### Hallazgos en el Camino Crítico:
- **Verificación RS256 Criptográfica**: Exitoso. `JwtAsymmetricService` rechaza tokens alterados o con firmas incompatibles usando `JWT_PUBLIC_KEY`.
- **Autorización Apátrida (Stateless RBAC)**: Exitoso. `RbacGuard` evalúa `permissions` desde el JWT sin latencia de base de datos.
- **Rutas Públicas**: En rutas públicas (`@Public()`), los guards se omiten limpiamente.

---

## 2. ⚡ Potential Side Effects (Efectos Secundarios Potenciales)

| Componente | Riesgo Identificado | Mitigación Implementada |
| :--- | :--- | :--- |
| **`AuditInterceptor` en Escritura** | Latencia adicional en peticiones `PUT`/`PATCH` al consultar el estado previo. | La llamada a `auditRepository.save()` se ejecuta de manera asíncrona sin bloquear la respuesta al cliente. |
| **Requerimiento de Headers en RBAC** | Peticiones sin el header `Authorization` | `JwtAuthGuard` y `RbacGuard` arrojan explícitamente `401 Unauthorized` / `403 Forbidden`. |
| **Formato JSend Global** | Respuestas devueltas directamente como objetos o arreglos. | `JSendResponseInterceptor` envuelve cualquier retorno en `{ status: "success", data: ... }`. |

---

## 3. 🔒 Security Vulnerability (Auditoría de Vulnerabilidades)

- **Sanitización de Datos Sensibles**: `AuditInterceptor` elimina propiedades sensibles antes de serializar el payload en la columna `JSONB` de `audit_logs`.
- **Protección de Llave Privada RS256**: `seed-api` **no posee ni lee la `JWT_PRIVATE_KEY`**. Solo utiliza la `JWT_PUBLIC_KEY` para verificación.
- **Limitación de Peticiones y Control de IP**: `IpFilterGuard` rechaza IPs restringidas y `ThrottlerGuard` limita la frecuencia de peticiones a 60/minuto.
