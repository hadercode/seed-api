# Seed API

**Seed API** es una semilla (*boilerplate/scaffold*) empresarial diseñada bajo una arquitectura modular y limpia, orientada a agilizar el desarrollo de APIs RESTful robustas y escalables. El objetivo principal de este proyecto es encapsular todas las necesidades transversales de una aplicación de producción (Infraestructura, Autenticación, RBAC, Logs, Almacenamiento, y Notificaciones), permitiendo a los desarrolladores enfocarse **exclusivamente** en la lógica de negocio particular de cada cliente.

Con **Seed API**, iniciar un nuevo proyecto es tan simple como clonar el repositorio, configurar las variables de entorno y comenzar a replicar la estructura de módulos de negocio.

---

## ✨ Características Principales y Módulos Incluidos

### 🛡️ 1. Seguridad & Acceso (Core Auth)
*   **Autenticación Completa:** Flujo robusto basado en JWT (*JSON Web Tokens*) que incluye login, registro, renovación automática mediante *Refresh Tokens* y recuperación de credenciales por medio de tokens seguros con expiración temporal.
*   **Control de Acceso Basado en Roles (RBAC):** Gestión granular de accesos. El sistema valida de manera jerárquica y mediante *middlewares* tanto el **Rol** del usuario (ej: *Admin*, *Supervisor*, *Client*) como sus **Permisos** específicos (ej: `billing.write`, `users.delete`) antes de permitir la ejecución de cualquier controlador.

### ⚙️ 2. Infraestructura & Configuración Extensible
*   **Validación de Entorno Estricta:** Carga centralizada de variables de entorno (`.env`). La semilla cuenta con un validador que interrumpe el arranque del servidor si falta alguna variable crítica (como credenciales de base de datos o llaves criptográficas).
*   **Manejador Global de Errores & Excepciones:** Interceptor unificado de fallos que previene caídas del servidor (*crashes*) y estandariza todas las respuestas de error en formato JSON, asegurando que jamás se expongan trazas de código o datos sensibles en entornos de producción.
*   **Capa de Persistencia y Migraciones:** Configuración lista para el manejo de migraciones de base de datos y *seeders* automáticos para poblar el sistema inicial con roles, permisos y el primer usuario administrador.

### 📊 3. Operaciones & Auditoría
*   **Módulo de Bitácora (Audit Logs):** *Middleware* automatizado para el registro de auditoría. Almacena de forma persistente qué usuario ejecutó qué acción, en qué endpoint, la IP de origen y las mutaciones realizadas, facilitando el cumplimiento de normativas de seguridad empresarial.
*   **Módulo de Notificaciones Agnóstico:** Abstracción para el envío de correos electrónicos y alertas. Preparado para alternar de manera transparente entre proveedores tradicionales (SMTP) y servicios cloud de alta disponibilidad (AWS SES, Mailgun, SendGrid) modificando únicamente el archivo de configuración.
*   **Gestor de Almacenamiento Multimedia (Storage):** Servicio agnóstico de subida y manipulación de archivos. Cuenta con un controlador de almacenamiento local para entornos de desarrollo y abstracciones listas para conectar almacenamiento de objetos en la nube (AWS S3, Cloudflare R2, Supabase Storage).

---

## 📂 Arquitectura de Carpetas (Enfoque Modular por Dominios)

El código está estructurado de forma que la infraestructura común (`core/`) permanezca completamente separada de los módulos de cara al cliente (`modules/`). Para crear una nueva funcionalidad de negocio, simplemente duplica un módulo existente dentro de la carpeta correspondiente.

```text
src/
├── core/                        # Núcleo del Sistema (Inmutable por proyecto)
│   ├── auth/                    # Controladores, servicios y middlewares de autenticación
│   ├── rbac/                    # Gestión de Roles, Permisos y interceptores de acceso
│   ├── config/                  # Validación de entorno (.env) y constantes globales
│   ├── errors/                  # Clases de excepciones personalizadas y manejador global
│   ├── database/                # Conexión, modelos base, migraciones y seeders iniciales
│   ├── logger/                  # Servicio de logs de sistema y auditoría de acciones
│   ├── storage/                 # Abstracción para S3, Cloudflare R2 o almacenamiento local
│   └── notifications/           # Motores de envío de correos y alertas (SMTP/Cloud Providers)
│
├── features/                     # Módulos de Negocio del Cliente (Extensible)
│   ├── users/                   # Módulo base de administración de usuarios
│   └── clientes/                # <-- Ejemplo de duplicación para añadir lógica de negocio
│       ├── clientes.controller  # Orquestador de peticiones HTTP del dominio
│       ├── clientes.service     # Capa puramente dedicada a las reglas de negocio
│       ├── clientes.routes      # Definición de endpoints e inyección de middlewares RBAC
│       └── clientes.model       # Definición de la estructura de datos o entidad
│
└── app.ts / main.ts             # Punto de entrada de la aplicación e inicialización
```

---

## 🛠️ Guía de Inicio Rápido

### Prerrequisitos
*   Entorno de ejecución compatible con la tecnología elegida.
*   **Docker** y **Docker Compose** instalado (Recomendado).

### Paso 1: Clonar e Instalar Dependencias
Clona este repositorio para usarlo como cimiento de tu nuevo software:
```bash
git clone https://github.com/tu-usuario/seed-api.git mi-nuevo-proyecto
cd mi-nuevo-proyecto
npm install # o el comando correspondiente a tu manejador de paquetes de preferencia
```

### Paso 2: Configurar las Variables de Entorno
Copia el archivo de plantilla provisto en la raíz y edita los valores con las credenciales correspondientes a tu nuevo entorno:
```bash
cp .env.example .env
```

### Paso 3: Levantar el Entorno Local mediante Docker
Inicia los servicios de base de datos, almacenamiento local y herramientas de caché de manera automatizada:
```bash
docker-compose up -d
```

### Paso 4: Ejecutar Migraciones y Seeders Iniciales
Aplica el esquema de base de datos base y crea los roles, permisos y el usuario inicial del sistema:
```bash
npm run db:migrate
npm run db:seed
```

### Paso 5: Iniciar en Modo Desarrollo
Arranca el servidor local con recarga en caliente (*hot-reload*):
```bash
npm run dev
```
---

## 📝 Licencia
Este proyecto está bajo la Licencia MIT. Puedes utilizarlo, modificarlo y distribuirlo libremente para proyectos personales o comerciales de tus clientes.