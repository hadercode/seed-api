-- 📦 Esquema Físico SQL: Módulo de Usuarios

-- 1. Tabla Principal de Usuarios
CREATE TABLE users (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    email VARCHAR(255) NOT NULL UNIQUE,
    first_name VARCHAR(100) NOT NULL,
    last_name VARCHAR(100) NOT NULL,
    password_hash VARCHAR(255),
    is_active BOOLEAN DEFAULT false,
    is_super_admin BOOLEAN DEFAULT false,
    activation_token VARCHAR(255), -- Almacena hash SHA-256
    activation_expires_at TIMESTAMP WITH TIME ZONE,
    
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    deleted_at TIMESTAMP WITH TIME ZONE,
    created_by_id UUID REFERENCES users(id) ON DELETE SET NULL
);

-- 2. Tabla Intermedia: Usuarios - Roles (Asumiendo que 'roles' existe)
CREATE TABLE user_roles (
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    role_id UUID REFERENCES roles(id) ON DELETE CASCADE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (user_id, role_id)
);

-- 3. Tabla: Excepciones / Sobrescritura de Permisos por Usuario
CREATE TABLE user_permission_overrides (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    resource_type VARCHAR(20) NOT NULL CHECK (resource_type IN ('module', 'permission')),
    resource_code VARCHAR(100) NOT NULL,
    is_granted BOOLEAN NOT NULL,
    
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    created_by_id UUID REFERENCES users(id) ON DELETE SET NULL
);

-- Índices Críticos para Rendimiento y Unicidad
-- a) Prevenir duplicados (No puede haber dos registros para un mismo usuario y recurso)
CREATE UNIQUE INDEX idx_user_permission_override_unique 
ON user_permission_overrides (user_id, resource_type, resource_code);

-- b) Acelerar consultas durante el login/resolución de permisos
CREATE INDEX idx_user_permission_overrides_user 
ON user_permission_overrides (user_id);

CREATE INDEX idx_users_email 
ON users (email);

CREATE INDEX idx_users_activation_token 
ON users (activation_token);
