-- Mantido por compatibilidade com a organização existente.
-- database/schema.sql é a fonte de referência para a estrutura do projeto.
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
