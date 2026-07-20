# 🧪 Reporte de Riesgos QA (QA Risk Report): Módulo de Usuarios

Este documento evalúa los riesgos críticos y los casos extremos asociados a las nuevas funcionalidades del módulo de usuarios, particularmente la asignación granular y revocación de permisos por usuario (Sobrescritura de Permisos - Modelo B).

## 1. Critical Path (Ruta Crítica)

- **Creación de Usuarios y Token de Activación**: Si el envío o la generación del token de activación fallan, los nuevos usuarios quedan inactivos de manera permanente hasta que un administrador regenere el enlace. La integridad del `activation_expires_at` debe probarse rigurosamente.
- **Activación de Cuenta**: Al activar la cuenta, el usuario asigna su contraseña. Este endpoint es `Public`, por ende, la validación del hash del token y su tiempo de vida (48 horas) debe ser perfecta para evitar secuestros de cuenta.
- **Resolución de Permisos (Login / Interceptors)**: El sistema de permisos ahora combina los roles base del usuario más sus `user_permission_overrides`. Si la lógica de mezcla (merge de grants y denys) falla, los usuarios podrían acceder a rutas restringidas o, peor, quedarse bloqueados de rutas permitidas.

## 2. Potential Side Effects (Efectos Secundarios Potenciales)

- **Conflictos Grant/Deny**: Un usuario podría tener un rol que le permite acceder al módulo de reportes, pero a su vez tener un `Deny` explícito para `reports.view`. El sistema debe asegurar que un `Deny` explícito **siempre tiene precedencia** sobre cualquier permiso proveniente de un rol.
- **Revocación de Permisos de SuperAdmin**: La lógica debe proteger de forma estricta a cualquier usuario marcado como `is_super_admin`. Si la UI o API permiten agregar restricciones a un SuperAdmin, podría resultar en un SuperAdmin inutilizable o causar errores en cascada.
- **Incoherencia en Cache de Permisos**: Si el sistema cachea los permisos del usuario al hacer login (en JWT o en caché persistente), los cambios hechos mediante `/api/v1/users/permissions` podrían no reflejarse hasta el próximo login del usuario, a menos que se implemente una invalidación activa.

## 3. Security Vulnerability (Vulnerabilidades de Seguridad)

- **Escalada de Privilegios**: Si el endpoint `/api/v1/users/permissions` no está correctamente protegido por el permiso `users.update`, un usuario malintencionado podría otorgarse a sí mismo el acceso a cualquier módulo (`grantModules: ["admin"]`).
- **Ataques de Fuerza Bruta en Token de Activación**: El token original es de 32 bytes aleatorios seguros, y en la BD se guarda su hash SHA-256 (no el raw token). Esto previene ataques, pero es crítico probar que el controlador no retorna el `rawActivationToken` a usuarios sin permisos adecuados.

## 4. Casos de Prueba Recomendados (QA Checklist)

1. **[ ] Activación:** Intentar activar una cuenta con un token expirado > 48 horas. Debe devolver 400 o 401.
2. **[ ] Reenvío:** Solicitar reenvío de enlace. Verificar que el token anterior queda invalidado (o que ambos expiran correctamente si se sobrescribe).
3. **[ ] Overrides - Precedencia Deny:** Usuario tiene rol `Admin` que incluye `reports.delete`. Asignar a este usuario explícitamente `denyPermissions: ["reports.delete"]`. Intentar usar el endpoint y validar que se rechaza (403).
4. **[ ] Overrides - Precedencia Grant:** Usuario sin roles. Asignar explícitamente `grantPermissions: ["users.read"]`. Verificar que puede listar usuarios.
5. **[ ] Protección SuperAdmin:** Hacer una petición a `/api/v1/users/permissions` intentando denegar un permiso a un UUID que corresponde a un Super Administrador. El sistema debe lanzar un Error 409 o 400.
6. **[ ] Validación Cruzada DTO:** Enviar en un payload de permisos `grantPermissions: ["audit"]` y al mismo tiempo `denyPermissions: ["audit"]`. El API debe detectar la colisión y retornar Error 400.
