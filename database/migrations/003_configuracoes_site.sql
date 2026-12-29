-- Configurações editáveis do rodapé institucional. Rode depois das migrações anteriores.
CREATE TABLE IF NOT EXISTS configuracoes_site (
    chave VARCHAR(64) PRIMARY KEY,
    valor TEXT NOT NULL,
    atualizado_por INT NULL,
    atualizado_em TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    CONSTRAINT fk_configuracoes_site_usuario FOREIGN KEY (atualizado_por)
        REFERENCES usuarios(id_usuario) ON UPDATE CASCADE ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
