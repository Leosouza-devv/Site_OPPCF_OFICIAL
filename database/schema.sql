CREATE TABLE IF NOT EXISTS usuarios (
    id_usuario INT PRIMARY KEY AUTO_INCREMENT,
    nome VARCHAR(45) NOT NULL,
    email VARCHAR(254) NOT NULL,
    data_nascimento DATE NOT NULL,
    senha_hash VARCHAR(255) NOT NULL,
    cidade VARCHAR(100) NULL,
    perfil VARCHAR(45) NULL,
    nivel_acesso INT NULL DEFAULT 0,
    id_linha_admin INT NULL,
    ativo TINYINT(1) NOT NULL DEFAULT 1,
    UNIQUE KEY uq_usuarios_nome (nome),
    UNIQUE KEY uq_usuarios_email (email),
    UNIQUE KEY uq_usuarios_linha_admin (id_linha_admin)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS linhas (
    id_linha INT PRIMARY KEY AUTO_INCREMENT,
    nome VARCHAR(200) NOT NULL,
    resumo VARCHAR(1000) NULL,
    pdf_path VARCHAR(200) NULL,
    orientador VARCHAR(100) NULL,
    orientandos VARCHAR(1000) NULL,
    objetivos VARCHAR(1000) NULL,
    imagem_url VARCHAR(500) NULL,
    status ENUM('rascunho', 'publicado', 'arquivado') NOT NULL DEFAULT 'publicado',
    criado_em TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    atualizado_em TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

ALTER TABLE usuarios
    ADD CONSTRAINT fk_usuarios_linha_admin FOREIGN KEY (id_linha_admin)
        REFERENCES linhas(id_linha) ON UPDATE CASCADE ON DELETE SET NULL;

CREATE TABLE IF NOT EXISTS publicacoes (
    id_publicacao INT PRIMARY KEY AUTO_INCREMENT,
    tipo VARCHAR(45) NOT NULL,
    titulo VARCHAR(200) NOT NULL,
    autores VARCHAR(1000) NOT NULL,
    resumo VARCHAR(3000) NULL,
    abstract VARCHAR(3000) NULL,
    pdf_path VARCHAR(200) NULL,
    id_linha INT NULL,
    conteudo TEXT NULL,
    data_publicacao DATE NULL,
    fonte VARCHAR(500) NULL,
    link_externo VARCHAR(500) NULL,
    imagem_capa VARCHAR(500) NULL,
    status ENUM('rascunho', 'publicado', 'arquivado') NOT NULL DEFAULT 'publicado',
    criado_em TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    atualizado_em TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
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
    organizacao VARCHAR(200) NULL,
    participantes TEXT NULL,
    imagem_url VARCHAR(500) NULL,
    status ENUM('rascunho', 'publicado', 'arquivado') NOT NULL DEFAULT 'publicado',
    atualizado_em TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    criado_em TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS evento_imagens (
    id_imagem INT PRIMARY KEY AUTO_INCREMENT,
    id_evento INT NOT NULL,
    caminho VARCHAR(500) NOT NULL,
    nome_original VARCHAR(255) NOT NULL,
    nome_armazenado VARCHAR(255) NOT NULL,
    mime_type VARCHAR(100) NOT NULL,
    tamanho_bytes INT UNSIGNED NOT NULL,
    enviado_por INT NULL,
    criado_em TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_evento_imagens_evento FOREIGN KEY (id_evento)
        REFERENCES eventos(id_evento) ON UPDATE CASCADE ON DELETE CASCADE,
    CONSTRAINT fk_evento_imagens_usuario FOREIGN KEY (enviado_por)
        REFERENCES usuarios(id_usuario) ON UPDATE CASCADE ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS configuracoes_site (
    chave VARCHAR(64) PRIMARY KEY,
    valor TEXT NOT NULL,
    atualizado_por INT NULL,
    atualizado_em TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    CONSTRAINT fk_configuracoes_site_usuario FOREIGN KEY (atualizado_por)
        REFERENCES usuarios(id_usuario) ON UPDATE CASCADE ON DELETE SET NULL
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
