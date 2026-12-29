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

CREATE TABLE IF NOT EXISTS linhas (
    id_linha INT PRIMARY KEY AUTO_INCREMENT,
    nome VARCHAR(200) NOT NULL,
    resumo VARCHAR(1000) NULL,
    pdf_path VARCHAR(200) NULL,
    orientador VARCHAR(100) NULL,
    orientandos VARCHAR(1000) NULL,
    objetivos VARCHAR(1000) NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS publicacoes (
    id_publicacao INT PRIMARY KEY AUTO_INCREMENT,
    tipo VARCHAR(45) NOT NULL,
    titulo VARCHAR(200) NOT NULL,
    autores VARCHAR(1000) NOT NULL,
    resumo VARCHAR(3000) NULL,
    abstract VARCHAR(3000) NULL,
    pdf_path VARCHAR(200) NULL,
    id_linha INT NULL,
    CONSTRAINT fk_publicacoes_linhas FOREIGN KEY (id_linha)
        REFERENCES linhas (id_linha)
        ON UPDATE CASCADE
        ON DELETE RESTRICT
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS eventos (
    id_evento INT PRIMARY KEY AUTO_INCREMENT,
    titulo VARCHAR(200) NOT NULL,
    descricao TEXT NOT NULL,
    data_evento DATE NOT NULL,
    horario VARCHAR(20) NULL,
    local_evento VARCHAR(200) NULL,
    link VARCHAR(500) NULL,
    criado_em TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS dados_indicadores (
    id_dado INT PRIMARY KEY AUTO_INCREMENT,
    indicador VARCHAR(200) NOT NULL,
    municipio VARCHAR(150) NOT NULL,
    ano SMALLINT UNSIGNED NOT NULL,
    valor DECIMAL(20,4) NOT NULL,
    unidade VARCHAR(80) NULL,
    fonte VARCHAR(300) NULL,
    criado_em TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
