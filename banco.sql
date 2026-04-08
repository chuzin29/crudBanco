CREATE DATABASE banco_simple;
USE banco_simple;

CREATE TABLE usuarios (
    id INT AUTO_INCREMENT PRIMARY KEY,
    nombre VARCHAR(100) NOT NULL,
    correo VARCHAR(100) UNIQUE NOT NULL,
    contrasena VARCHAR(255) NOT NULL,
    saldo DECIMAL(10,2) DEFAULT 0,
    es_admin TINYINT DEFAULT 0
);

INSERT INTO usuarios (nombre, correo, contrasena, saldo, es_admin) 
VALUES (
    'Administrador',
    'admin@admin.com',
    SHA2('123', 256),
    1000,
    1
);

CREATE USER 'Administrador'@'localhost' IDENTIFIED BY '123';
GRANT ALL PRIVILEGES ON *.* TO 'Administrador'@'localhost' WITH GRANT OPTION;
FLUSH PRIVILEGES;