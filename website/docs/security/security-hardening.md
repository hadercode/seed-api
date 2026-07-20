---
sidebar_position: 1
title: 🛡️ Blindaje de Seguridad y Protección de API
description: Documentación de Rate Limiting, IP Whitelist/Blacklist, Helmet y Protección contra Fuerzas Bruta.
---

# 🛡️ Guía de Blindaje de Seguridad y Protección de la API

Esta documentación describe la arquitectura, controles de seguridad y comportamientos del sistema ante intentos de ataque, bots de fuerza bruta o peticiones desde direcciones IP no autorizadas.

---

## 📑 Tabla de Contenidos
1. [Visión General](#1-visión-general)
2. [Control de Acceso por IP (Blacklist & Whitelist en BD)](#2-control-de-acceso-por-ip-blacklist--whitelist-en-bd)
3. [Protección de Tasa de Peticiones (Rate Limiting)](#3-protección-de-tasa-de-peticiones-rate-limiting)
4. [Protección de Cabeceras HTTP y Payload (Helmet)](#4-protección-de-cabeceras-http-y-payload-helmet)
5. [Respuestas de Error Estándar JSend](#5-respuestas-de-error-estándar-jsend)
6. [Guía para Desarrolladores y DevOps](#6-guía-para-desarrolladores-y-devops)

---

## 1. Visión General

La API implementa una arquitectura defensiva en capas (Defense-in-Depth) respaldada por **NestJS**, **TypeORM** y **PostgreSQL**.

```mermaid
flowchart TD
    Req[Cliente HTTP] --> Proxy[Reverse Proxy / Cloudflare / Nginx]
    Proxy --> IpGuard[IpFilterGuard]
    IpGuard -->|IP en Blacklist| Blocked[HTTP 403 Forbidden]
    IpGuard -->|IP Permitida| RateGuard[ThrottlerGuard]
    RateGuard -->|Límite Excedido| RateLimit[HTTP 429 Too Many Requests]
    RateGuard -->|Bajo Límite| JwtGuard[JwtAuthGuard & RbacGuard]
    JwtGuard --> Controller[AuthController / Business Controllers]
```

---

## 2. Control de Acceso por IP (Blacklist & Whitelist en BD)

### Mapeo de Base de Datos (`ip_access_controls`)

Las direcciones IP bloqueadas o permitidas se persisten en PostgreSQL a través de la entidad `IpAccessControlOrmEntity`.

#### Campos Principales:
- `id` (UUID): Identificador único de la regla.
- `ip_address` (VARCHAR(45)): Dirección IPv4 o IPv6.
- `type` (VARCHAR(20)): `'BLACKLIST'` (IP Bloqueada) o `'WHITELIST'` (IP Permitida).
- `reason` (VARCHAR(255)): Motivo del registro o auto-bloqueo.
- `is_active` (BOOLEAN): Estado activo de la regla.
- `expires_at` (TIMESTAMPTZ): Expiración del bloqueo (`null` = Permanente).

### Caching de Alto Rendimiento en Memoria (`IpSecurityService`)
Para evitar sobrecargar PostgreSQL en cada petición HTTP incidente:
- `IpSecurityService` carga en memoria (`O(1)`) las IPs activas al iniciar la aplicación.
- Si la API detecta comportamiento de atacante o intentos fallidos repetidos, invoca `IpSecurityService.blockIp(clientIp, reason)`, registrando la IP en la BD y sincronizándola inmediatamente en la caché.

---

## 3. Protección de Tasa de Peticiones (Rate Limiting)

El sistema utiliza `@nestjs/throttler` configurado globalmente:

### Reglas de Tasa de Peticiones:
- **Límite Global**: Máximo **60 peticiones por minuto** por dirección IP.
- **Endpoints de Auth Sensibles (`/api/v1/auth/login` y `/api/v1/auth/forgot-password`)**:
  - Decorados con `@Throttle({ default: { limit: 5, ttl: 60000 } })`.
  - **Máximo 5 intentos por minuto** por IP para prevenir ataques de fuerza bruta con diccionarios de contraseñas.

---

## 4. Protección de Cabeceras HTTP y Payload (Helmet)

### Cabeceras Inyectadas por Helmet:
- `X-Content-Type-Options: nosniff`: Previene ataques de MIME-sniffing.
- `X-Frame-Options: SAMEORIGIN`: Previene ataques de Clickjacking.
- `Strict-Transport-Security` (HSTS): Fuerza conexiones HTTPS seguras.
- `X-Powered-By`: Oculta la firma del framework Express/NestJS.

### Restricción de Cuerpo HTTP (Payload Size Limit):
- `json({ limit: '10kb' })`: Limita el payload JSON entrante a un máximo de 10 KB para prevenir ataques de Denegación de Servicio (DoS) por Payload Bombing.

---

## 5. Respuestas de Error Estándar JSend

### A) Intento desde IP Bloqueada (`HTTP 403 Forbidden`)

```json
{
  "status": "error",
  "message": "Acceso denegado: Tu dirección IP está restringida por las políticas de seguridad de la API.",
  "data": null,
  "code": 403
}
```

### B) Exceso de Rate Limit (`HTTP 429 Too Many Requests`)

```json
{
  "status": "error",
  "message": "ThrottlerException: Too Many Requests",
  "data": null,
  "code": 429
}
```

---

## 6. Guía para Desarrolladores y DevOps

### Adición Manual de IP a la Lista Negra vía `IpSecurityService`
```typescript
// Bloqueo manual o programático por 60 minutos
await this.ipSecurityService.blockIp('192.168.1.100', 'Ataque de escaneo detectado', 60);
```

### Extracción Limpia de la IP del Cliente en Controladores
```typescript
@Post('endpoint-sensible')
async handler(@ClientIp() clientIp: string) {
  console.log('Petición recibida de:', clientIp);
}
```

### Variables de Entorno de Seguridad (`.env`)
```env
IP_BLACKLIST=192.168.1.50,10.0.0.99
IP_WHITELIST=
RATE_LIMIT_TTL=60000
RATE_LIMIT_MAX=60
CORS_ALLOWED_ORIGINS=http://localhost:3000,http://localhost:5173
```
