-- Rode após 001_usuarios_legados.sql em bancos já existentes, somente após exportação/backup.
-- Os campos novos de conteúdo preservam os registros e marcam o conteúdo antigo como publicado.
DROP PROCEDURE IF EXISTS oppcf_add_column_002;
DELIMITER $$
CREATE PROCEDURE oppcf_add_column_002(IN target_table VARCHAR(64), IN target_column VARCHAR(64), IN definition_sql VARCHAR(500))
BEGIN
    DECLARE found_column INT DEFAULT 0;
    SELECT COUNT(*) INTO found_column FROM information_schema.columns
      WHERE table_schema=DATABASE() AND table_name=target_table AND column_name=target_column;
    IF found_column=0 THEN
        SET @migration_sql=CONCAT('ALTER TABLE `', target_table, '` ADD COLUMN `', target_column, '` ', definition_sql);
        PREPARE migration_stmt FROM @migration_sql;
        EXECUTE migration_stmt;
        DEALLOCATE PREPARE migration_stmt;
    END IF;
END$$
DELIMITER ;

CALL oppcf_add_column_002('linhas','imagem_url','VARCHAR(500) NULL');
CALL oppcf_add_column_002('linhas','status','ENUM(''rascunho'',''publicado'',''arquivado'') NOT NULL DEFAULT ''publicado''');
CALL oppcf_add_column_002('linhas','criado_em','TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP');
CALL oppcf_add_column_002('linhas','atualizado_em','TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP');

CALL oppcf_add_column_002('publicacoes','conteudo','TEXT NULL');
CALL oppcf_add_column_002('publicacoes','data_publicacao','DATE NULL');
CALL oppcf_add_column_002('publicacoes','fonte','VARCHAR(500) NULL');
CALL oppcf_add_column_002('publicacoes','link_externo','VARCHAR(500) NULL');
CALL oppcf_add_column_002('publicacoes','imagem_capa','VARCHAR(500) NULL');
CALL oppcf_add_column_002('publicacoes','status','ENUM(''rascunho'',''publicado'',''arquivado'') NOT NULL DEFAULT ''publicado''');
CALL oppcf_add_column_002('publicacoes','criado_em','TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP');
CALL oppcf_add_column_002('publicacoes','atualizado_em','TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP');

CALL oppcf_add_column_002('eventos','organizacao','VARCHAR(200) NULL');
CALL oppcf_add_column_002('eventos','participantes','TEXT NULL');
CALL oppcf_add_column_002('eventos','imagem_url','VARCHAR(500) NULL');
CALL oppcf_add_column_002('eventos','status','ENUM(''rascunho'',''publicado'',''arquivado'') NOT NULL DEFAULT ''publicado''');
CALL oppcf_add_column_002('eventos','atualizado_em','TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP');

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

DROP PROCEDURE oppcf_add_column_002;
