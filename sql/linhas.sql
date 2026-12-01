-- Mantido por compatibilidade com a organização existente.
-- database/schema.sql é a fonte de referência para a estrutura do projeto.
CREATE TABLE IF NOT EXISTS linhas (
    id_linha INT PRIMARY KEY AUTO_INCREMENT,
    nome VARCHAR(200) NOT NULL,
    resumo VARCHAR(1000) NULL,
    pdf_path VARCHAR(200) NULL,
    orientador VARCHAR(100) NULL,
    orientandos VARCHAR(1000) NULL,
    objetivos VARCHAR(1000) NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
