-- Crear DB
CREATE DATABASE IF NOT EXISTS cementerio_db;
USE cementerio_db;

-- Roles mínimos
CREATE TABLE IF NOT EXISTS roles (
  role_id INT PRIMARY KEY,
  name    VARCHAR(50) NOT NULL UNIQUE
);

INSERT INTO roles (role_id, name) VALUES
  (1, 'PROMOTOR'),
  (2, 'DIGITADOR'),
  (3, 'ENFERMERA'),
  (4, 'ADMIN')
ON DUPLICATE KEY UPDATE name = VALUES(name);

-- Usuarios
CREATE TABLE IF NOT EXISTS usuarios (
  user_id     INT AUTO_INCREMENT PRIMARY KEY,
  role_id     INT NOT NULL,
  nombre      VARCHAR(80) NOT NULL,
  email       VARCHAR(120) NOT NULL UNIQUE,
  password_hash VARCHAR(255) NOT NULL,
  activo      TINYINT(1) NOT NULL DEFAULT 1,
  creado_en   TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_users_role FOREIGN KEY (role_id) REFERENCES roles(role_id)
);

-- Refresh tokens
CREATE TABLE IF NOT EXISTS refresh_tokens (
  token_id   INT AUTO_INCREMENT PRIMARY KEY,
  user_id    INT NOT NULL,
  token      VARCHAR(500) NOT NULL UNIQUE,
  revoked    BOOLEAN DEFAULT FALSE,
  expires_at DATETIME NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_rt_user FOREIGN KEY (user_id) REFERENCES usuarios(user_id) ON DELETE CASCADE,
  INDEX idx_token (token),
  INDEX idx_user_id (user_id),
  INDEX idx_expires_at (expires_at)
);
