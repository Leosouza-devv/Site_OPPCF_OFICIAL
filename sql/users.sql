-- Tabela oficial de usuários; não crie outra tabela chamada users.
-- database/schema.sql é a fonte de referência para a estrutura do projeto.
CREATE TABLE IF NOT EXISTS usuarios (
    id_usuario INT PRIMARY KEY AUTO_INCREMENT,
    nome VARCHAR(45) NOT NULL,
    email VARCHAR(254) NOT NULL,
    data_nascimento DATE NOT NULL,
    senha_hash VARCHAR(255) NOT NULL,
    cidade VARCHAR(100) NULL,
    perfil VARCHAR(45) NULL,
    nivel_acesso INT NULL DEFAULT 0,
    UNIQUE KEY uq_usuarios_nome (nome),
    UNIQUE KEY uq_usuarios_email (email)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
