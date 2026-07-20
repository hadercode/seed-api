# 🛡️ Reporte de Riesgos Obligatorio (QA Assurance)

**Módulo Auditado:** `src/core` (Autenticación RS256, RBAC, Auditoría y Restablecimiento de Contraseñas)  
**Estado de la Suite de Pruebas:** ✅ 4/4 Test Suites Pasadas (9/9 Pruebas Unitarias Ejecutadas con Éxito).

---

## 1. 🎯 Critical Path (Camino Crítico de la Aplicación)

El camino crítico abarca el flujo completo desde la autenticación del usuario hasta la autorización por roles y el registro inmutable de auditoría:

```mermaid
sequenceDiagram
    autonumber
    actor Cliente
    participant Guard as JwtAuthGuard & RbacGuard
    participant Interceptor as AuditInterceptor
    participant App as UseCase / Controller
    participant Repo as AuditLogRepository

    Cliente->>Guard: HTTP Request + Bearer JWT RS256
    Note over Guard: Valida firma asimétrica y permisos @RequirePermissions
    Guard-->>Interceptor: Permite paso
    Interceptor->>Interceptor: Captura estado previo (UPDATE / DELETE)
    Interceptor->>App: Invoca Handler
    App-->>Interceptor: Retorna respuesta de negocio
    Interceptor->>Repo: Persiste AuditLog (Background non-blocking)
    Interceptor-->>Cliente: Retorna JSend Response { status: "success", data }
```

### Hallazgos en el Camino Crítico:
- **Verificación RS256 Criptográfica**: Exitoso. `JwtAsymmetricService` rechaza tokens con algoritmos simétricos o alterados.
- **Validez de Sesiones**: En rutas públicas (`@Public()`), el middleware omite la validación de tokens de manera limpia.

---

## 2. ⚡ Potential Side Effects (Efectos Secundarios Potenciales)

| Componente | Riesgo Identificado | Mitigación Implementada |
| :--- | :--- | :--- |
| **`AuditInterceptor` en Escritura** | Latencia adicional en peticiones `PUT`/`PATCH` al consultar el estado previo (`previousState`). | La llamada a `auditRepository.save()` se ejecuta en segundo plano de manera asíncrona (`catch` no bloqueante) para no afectar la latencia del cliente. |
| **Requerimiento de Headers en RBAC** | Faltantes en headers como `Authorization` | El `RbacGuard` arroja explícitamente `403 Forbidden` respaldado por `GlobalExceptionFilter`. |
| **Formato JSend Global** | Respuestas devueltas directamente como arreglos u objetos crudos. | `JSendResponseInterceptor` envuelve cualquier retorno no estructurado en `{ status: "success", data: ... }`. |

---

## 3. 🔒 Security Vulnerability (Auditoría de Vulnerabilidades de Seguridad)

- **Sanitización de Datos Sensibles**:
  - `AuditInterceptor` elimina automáticamente las propiedades `password`, `passwordHash`, `token` y `refreshToken` antes de serializar el payload en la columna `JSONB` de `audit_logs`.
- **Protección de Llave Privada RS256**:
  - La clave privada (`JWT_PRIVATE_KEY`) solo debe estar presente en el entorno donde se emiten los tokens (Servidor de Auth). El resto de guards o microservicios solo requieren la clave pública (`JWT_PUBLIC_KEY`).
- **Seguridad en Recuperación de Contraseñas**:
  - Los tokens enviados al usuario son hashes unidireccionales SHA-256 (`tokenHash`) con expiración forzada de 60 minutos y bandera de uso único (`markAsUsed()`).
