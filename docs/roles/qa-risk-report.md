# 🕵️ Reporte de Aseguramiento de Calidad y Riesgos: Módulo de Roles (`docs/roles`)

Este informe evalúa la superficie de riesgo, integridad de datos y casos de borde para la funcionalidad de **Gestión de Roles**.

---

## 1️⃣ Critical Path (Ruta Crítica de Negocio)
- **Eliminación Condicional de Roles**: El endpoint `DELETE /api/v1/roles/:id` DEBE bloquear la eliminación de cualquier rol que posea usuarios asignados activamente (`usersCount > 0`). Si este control fallara, los usuarios asociados a dicho rol perderían instantáneamente sus permisos RBAC en runtime.
- **Inmutabilidad del Código de Rol (`code`)**: El identificador de negocio (`code`, ej. `ADMIN`, `SUPERVISOR`) NO debe ser alterado mediante el endpoint de edición `PUT /api/v1/roles/:id`, ya que la lógica de seguridad y los guardias RBAC (`@RequirePermissions`) dependen de la estabilidad de las claves.

---

## 2️⃣ Potential Side Effects (Efectos Secundarios Potenciales)
- **Desactivación de Roles (`isActive = false`)**:
  - Al desactivar un rol, la aplicación debe garantizar que no se pueda asignar dicho rol a **nuevos** usuarios en `POST /api/v1/users` o `PUT /api/v1/users/:id`.
  - Debe evaluarse la política de sesión de los usuarios que *ya* poseen ese rol desactivado (si mantienen acceso inmediato o si sus permisos revocados se reflejan en el siguiente refresco de JWT).
- **Asignación de Roles en Usuarios**: Cualquier cambio en el modelo o en la tabla de `roles` afecta directamente a las consultas relacionales de `user_roles` y a la generación de tokens de autenticación/permisos.

---

## 3️⃣ Security Vulnerabilities & Edge Cases (Vulnerabilidades y Casos de Borde)
- **Escalada de Privilegios**:
  - Los endpoints de roles están protegidos mediante los permisos explícitos `roles.read`, `roles.create`, `roles.update` y `roles.delete`.
  - Se debe asegurar que un usuario sin rol de administrador no pueda auto-asignarse permisos superiores o modificar el rol que le otorga su propio acceso.
- **Inyección y Formateo de Código**:
  - El campo `code` requiere sanitización estricta (`matches: /^[A-Z0-9_]+$/`) para prevenir inyecciones de espacios o caracteres especiales que entorpezcan las comparaciones de cadenas.
- **Race Conditions en Eliminación**:
  - Si dos administradores intentan asignar un usuario a un rol y eliminar dicho rol simultáneamente, la restricción referencial `FK` a nivel de base de datos (`user_roles`) debe actuar como salvaguarda secundaria impidiendo el borrado si se inserta una relación concurrentemente.
