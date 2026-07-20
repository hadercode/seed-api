# 🚀 Seed API - Plantilla Semilla para Microservicios (Resource Server RS256)

**Seed API** es la plantilla base (*boilerplate / scaffold*) estándar de la empresa basada en **NestJS y Clean Architecture**. 

Está diseñada para servir como punto de partida inmediato en el desarrollo de **servicios y APIs de negocio de la organización** (ej: `billing-api`, `crm-api`, `inventory-api`).

---

## 🏛️ Arquitectura de Seguridad Empresarial

`seed-api` actúa exclusivamente como un **Resource Server (Consumidor)** dentro del esquema de seguridad de la empresa. **NO maneja tablas de usuarios, contraseñas, login ni emisión de tokens**. Toda la autenticación reside en el **`identity-service`** (Servidor Central de Identidad / SSO).

```mermaid
sequenceDiagram
    autonumber
    actor Usuario
    participant Frontend as App Web / Móvil
    participant Identity as identity-service (IdP)
    participant SeedAPI as Microservicio de Negocio (seed-api)

    Usuario->>Frontend: 1. Ingresa credenciales (email/password)
    Frontend->>Identity: 2. POST /api/v1/auth/login
    Identity-->>Frontend: 3. Responde JWT firmado (con RS256 Clave Privada)
    Note over Frontend: Almacena JWT con claims: sub, email, permissions[]

    Usuario->>Frontend: 4. Interactúa con una función de negocio
    Frontend->>SeedAPI: 5. GET /api/v1/products (Header Authorization: Bearer JWT)
    Note over SeedAPI: Valida la firma del JWT con la Clave Pública RS256 (0 llamadas a BD)
    Note over SeedAPI: Evalúa permissions[] o isSuperAdmin en memoria (Stateless)
    SeedAPI-->>Frontend: 6. Responde 200 OK con los datos del recurso
```

---

## ✨ Características Principales

* **🛡️ Validación de Tokens RS256 Desacoplada (Latencia 0):** `seed-api` solo lee la `JWT_PUBLIC_KEY`. La firma de los tokens entrantes se valida en memoria sin sobrecargar ni consultar la base de datos de usuarios.
* **⚡ Autorización Apátrida (Stateless RBAC):** La autorización de endpoints mediante `@RequirePermissions('products:read')` se evalúa analizando los *claims* (`permissions: string[]`) contenidos dentro del JWT.
* **🏗️ Clean Architecture & Slices Verticales:** Estructura desacoplada y dividida en dominios (`Domain`, `Application`, `Infrastructure`, `Presentation`), facilitando la mantenibilidad a largo plazo.
* **📊 Auditoría & Seguridad Perimetral:** Incluye interceptores automáticos de auditoría (`AuditLog`), listas de control de acceso por IP (`IpFilterGuard`), limitador de tasa de peticiones (`ThrottlerGuard`) y manejo global estandarizado de excepciones (formato JSend).
* **📚 Documentación Interactiva Integrada:** Swagger UI autogenerado en `/api/docs` y portal Docusaurus para documentación viva.

---

## 📂 Estructura de Carpetas

```text
src/
├── core/                                 # Núcleo Transversal (Inmutable por proyecto)
│   ├── infrastructure/
│   │   ├── auth/                        # JwtAuthGuard, RbacGuard, JwtAsymmetricService
│   │   ├── security/                    # IpFilterGuard, IpSecurityService
│   │   ├── audit/                       # AuditInterceptor, RecordAuditLogUseCase
│   │   └── http/                        # JSendResponseInterceptor, GlobalExceptionFilter
│   └── domain/                          # Excepciones globales y contratos base
│
├── modules/                             # Módulos de Negocio del Proyecto (Extensible)
│   └── products/                        # Módulo de Ejemplo demostrativo de Clean Architecture
│       ├── domain/                      # Entidad Product y Contrato IProductRepository
│       ├── application/                 # Casos de Uso (GetProducts, CreateProduct)
│       ├── infrastructure/              # Persistencia TypeORM (ProductOrmEntity, Repository)
│       └── presentation/                # ProductsController y DTOs con Swagger
│
├── database/                            # Seeders iniciales
└── main.ts                              # Punto de entrada de la aplicación NestJS
```

---

## 🛠️ Guía de Inicio Rápido (Crear un Nuevo Microservicio)

### Paso 1: Clonar el Repositorio
```bash
git clone https://github.com/tu-empresa/seed-api.git mi-nuevo-microservicio
cd mi-nuevo-microservicio
npm install
```

### Paso 2: Configurar las Variables de Entorno
Copia la plantilla de desarrollo y configura la clave pública del servidor de identidad:
```bash
cp .env.example .env.development
```

En `.env.development`:
```env
PORT=3000
NODE_ENV=development

# Clave Pública RS256 del Identity Server
JWT_PUBLIC_KEY="-----BEGIN PUBLIC KEY-----\n..."

# Base de Datos PostgreSQL del nuevo microservicio
DB_HOST=localhost
DB_PORT=5432
DB_USERNAME=postgres
DB_PASSWORD=postgres
DB_DATABASE=mi_nuevo_microservicio_db
DB_SYNCHRONIZE=true
```

### Paso 3: Ejecutar Migraciones / Seeding de Ejemplo
```bash
npm run seed
```

### Paso 4: Iniciar en Modo Desarrollo
```bash
npm run start:dev
```
* La API estará escuchando en `http://localhost:3000`.
* La documentación interactiva Swagger estará disponible en `http://localhost:3000/api/docs`.

---

## 🧪 Pruebas Automatizadas

Ejecutar la suite completa de pruebas unitarias e integración:
```bash
npm run test
```

Verificar la compilación estricta de tipos de TypeScript:
```bash
npx tsc --noEmit
```

---

## 📝 Licencia
Propiedad exclusiva para uso interno de la organización.