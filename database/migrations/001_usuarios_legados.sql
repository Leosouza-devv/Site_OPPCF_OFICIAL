-- Migração aditiva para banco legado MySQL 8.0.29+.
-- Faça backup e execute uma vez manualmente, fora da inicialização da aplicação.
-- Nenhum registro ou coluna legada é removido.
DROP PROCEDURE IF EXISTS oppcf_migrate_001;
DELIMITER $$
CREATE PROCEDURE oppcf_migrate_001()
BEGIN
    DECLARE n INT DEFAULT 0;
    DECLARE duplicates_found INT DEFAULT 0;
    DECLARE duplicate_emails_found INT DEFAULT 0;
    DECLARE duplicate_line_admins_found INT DEFAULT 0;
    DECLARE orphaned_publications INT DEFAULT 0;
    DECLARE col_type TEXT;

    SELECT COUNT(*) INTO n FROM information_schema.columns WHERE table_schema=DATABASE() AND table_name='usuarios' AND column_name='nome';
    IF n=0 THEN ALTER TABLE usuarios ADD COLUMN nome VARCHAR(45) NULL; END IF;
    SELECT COUNT(*) INTO n FROM information_schema.columns WHERE table_schema=DATABASE() AND table_name='usuarios' AND column_name='email';
    IF n=0 THEN ALTER TABLE usuarios ADD COLUMN email VARCHAR(254) NULL;
    ELSE ALTER TABLE usuarios MODIFY COLUMN email VARCHAR(254) NULL; END IF;
    SELECT COUNT(*) INTO n FROM information_schema.columns WHERE table_schema=DATABASE() AND table_name='usuarios' AND column_name='data_nascimento';
    IF n=0 THEN ALTER TABLE usuarios ADD COLUMN data_nascimento DATE NULL; END IF;
    SELECT COUNT(*) INTO n FROM information_schema.columns WHERE table_schema=DATABASE() AND table_name='usuarios' AND column_name='senha_hash';
    IF n=0 THEN ALTER TABLE usuarios ADD COLUMN senha_hash VARCHAR(255) NULL; END IF;
    SELECT COUNT(*) INTO n FROM information_schema.columns WHERE table_schema=DATABASE() AND table_name='usuarios' AND column_name='cidade';
    IF n=0 THEN ALTER TABLE usuarios ADD COLUMN cidade VARCHAR(100) NULL; END IF;
    SELECT COUNT(*) INTO n FROM information_schema.columns WHERE table_schema=DATABASE() AND table_name='usuarios' AND column_name='perfil';
    IF n=0 THEN ALTER TABLE usuarios ADD COLUMN perfil VARCHAR(45) NULL; END IF;
    SELECT COUNT(*) INTO n FROM information_schema.columns WHERE table_schema=DATABASE() AND table_name='usuarios' AND column_name='nivel_acesso';
    IF n=0 THEN ALTER TABLE usuarios ADD COLUMN nivel_acesso INT NULL DEFAULT 0; END IF;
    SELECT COUNT(*) INTO n FROM information_schema.columns WHERE table_schema=DATABASE() AND table_name='usuarios' AND column_name='id_linha_admin';
    IF n=0 THEN ALTER TABLE usuarios ADD COLUMN id_linha_admin INT NULL; END IF;
    SELECT COUNT(*) INTO n FROM information_schema.columns WHERE table_schema=DATABASE() AND table_name='usuarios' AND column_name='ativo';
    IF n=0 THEN ALTER TABLE usuarios ADD COLUMN ativo TINYINT(1) NOT NULL DEFAULT 1; END IF;
    UPDATE usuarios SET nivel_acesso=0 WHERE nivel_acesso IS NULL;

    -- Colunas antigas continuam presentes e seus tipos permanecem. Só se retira NOT NULL
    -- delas para que novos cadastros do modelo atual não precisem inventar email/id_acesso.
    SELECT COUNT(*) INTO n FROM information_schema.columns WHERE table_schema=DATABASE() AND table_name='usuarios' AND column_name='email' AND is_nullable='NO';
    IF n>0 THEN
        SELECT column_type INTO col_type FROM information_schema.columns WHERE table_schema=DATABASE() AND table_name='usuarios' AND column_name='email';
        SET @sql=CONCAT('ALTER TABLE usuarios MODIFY COLUMN email ', col_type, ' NULL'); PREPARE stmt FROM @sql; EXECUTE stmt; DEALLOCATE PREPARE stmt;
    END IF;
    SELECT COUNT(*) INTO n FROM information_schema.columns WHERE table_schema=DATABASE() AND table_name='usuarios' AND column_name='id_acesso' AND is_nullable='NO';
    IF n>0 THEN
        SELECT column_type INTO col_type FROM information_schema.columns WHERE table_schema=DATABASE() AND table_name='usuarios' AND column_name='id_acesso';
        SET @sql=CONCAT('ALTER TABLE usuarios MODIFY COLUMN id_acesso ', col_type, ' NULL'); PREPARE stmt FROM @sql; EXECUTE stmt; DEALLOCATE PREPARE stmt;
    END IF;

    SELECT COUNT(*) INTO n FROM information_schema.statistics WHERE table_schema=DATABASE() AND table_name='usuarios' AND index_name='uq_usuarios_nome';
    SELECT COUNT(*) INTO duplicates_found FROM (SELECT nome FROM usuarios WHERE nome IS NOT NULL GROUP BY nome HAVING COUNT(*)>1) d;
    IF n=0 AND duplicates_found=0 THEN ALTER TABLE usuarios ADD UNIQUE KEY uq_usuarios_nome (nome); END IF;
    SELECT COUNT(*) INTO n FROM information_schema.statistics WHERE table_schema=DATABASE() AND table_name='usuarios' AND index_name='uq_usuarios_email';
    SELECT COUNT(*) INTO duplicate_emails_found FROM (SELECT email FROM usuarios WHERE email IS NOT NULL GROUP BY email HAVING COUNT(*)>1) d;
    IF n=0 AND duplicate_emails_found=0 THEN ALTER TABLE usuarios ADD UNIQUE KEY uq_usuarios_email (email); END IF;
    SELECT COUNT(*) INTO n FROM information_schema.statistics WHERE table_schema=DATABASE() AND table_name='usuarios' AND index_name='uq_usuarios_linha_admin';
    SELECT COUNT(*) INTO duplicate_line_admins_found FROM (SELECT id_linha_admin FROM usuarios WHERE id_linha_admin IS NOT NULL GROUP BY id_linha_admin HAVING COUNT(*)>1) d;
    IF n=0 AND duplicate_line_admins_found=0 THEN ALTER TABLE usuarios ADD UNIQUE KEY uq_usuarios_linha_admin (id_linha_admin); END IF;

    -- Conteúdo e identificadores ausentes são acrescentados sem apagar os registros existentes.
    SELECT COUNT(*) INTO n FROM information_schema.columns WHERE table_schema=DATABASE() AND table_name='linhas' AND column_name='resumo';
    IF n=0 THEN ALTER TABLE linhas ADD COLUMN resumo VARCHAR(1000) NULL; END IF;
    SELECT COUNT(*) INTO n FROM information_schema.columns WHERE table_schema=DATABASE() AND table_name='linhas' AND column_name='pdf_path';
    IF n=0 THEN ALTER TABLE linhas ADD COLUMN pdf_path VARCHAR(200) NULL; END IF;
    SELECT COUNT(*) INTO n FROM information_schema.columns WHERE table_schema=DATABASE() AND table_name='linhas' AND column_name='orientador';
    IF n=0 THEN ALTER TABLE linhas ADD COLUMN orientador VARCHAR(100) NULL; END IF;
    SELECT COUNT(*) INTO n FROM information_schema.columns WHERE table_schema=DATABASE() AND table_name='linhas' AND column_name='orientandos';
    IF n=0 THEN ALTER TABLE linhas ADD COLUMN orientandos VARCHAR(1000) NULL; END IF;
    SELECT COUNT(*) INTO n FROM information_schema.columns WHERE table_schema=DATABASE() AND table_name='linhas' AND column_name='objetivos';
    IF n=0 THEN ALTER TABLE linhas ADD COLUMN objetivos VARCHAR(1000) NULL; END IF;
    UPDATE usuarios u JOIN linhas l ON l.id_linha=u.nivel_acesso-1
        SET u.id_linha_admin=l.id_linha WHERE u.nivel_acesso>=2 AND u.id_linha_admin IS NULL;
    SELECT COUNT(*) INTO n FROM information_schema.referential_constraints
      WHERE constraint_schema=DATABASE() AND table_name='usuarios' AND constraint_name='fk_usuarios_linha_admin';
    IF n=0 THEN
        ALTER TABLE usuarios ADD CONSTRAINT fk_usuarios_linha_admin FOREIGN KEY (id_linha_admin)
            REFERENCES linhas(id_linha) ON UPDATE CASCADE ON DELETE SET NULL;
    END IF;

    SELECT COUNT(*) INTO n FROM information_schema.columns WHERE table_schema=DATABASE() AND table_name='publicacoes' AND column_name='resumo';
    IF n=0 THEN ALTER TABLE publicacoes ADD COLUMN resumo VARCHAR(3000) NULL; END IF;
    SELECT COUNT(*) INTO n FROM information_schema.columns WHERE table_schema=DATABASE() AND table_name='publicacoes' AND column_name='abstract';
    IF n=0 THEN ALTER TABLE publicacoes ADD COLUMN abstract VARCHAR(3000) NULL; END IF;
    SELECT COUNT(*) INTO n FROM information_schema.columns WHERE table_schema=DATABASE() AND table_name='publicacoes' AND column_name='pdf_path';
    IF n=0 THEN ALTER TABLE publicacoes ADD COLUMN pdf_path VARCHAR(200) NULL; END IF;
    SELECT COUNT(*) INTO n FROM information_schema.columns WHERE table_schema=DATABASE() AND table_name='publicacoes' AND column_name='id_linha';
    IF n=0 THEN ALTER TABLE publicacoes ADD COLUMN id_linha INT NULL; END IF;

    CREATE TABLE IF NOT EXISTS eventos (
        id_evento INT PRIMARY KEY AUTO_INCREMENT, titulo VARCHAR(200) NOT NULL, descricao TEXT NOT NULL,
        data_evento DATE NOT NULL, horario VARCHAR(20) NULL, local_evento VARCHAR(200) NULL,
        link VARCHAR(500) NULL, criado_em TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
    CREATE TABLE IF NOT EXISTS dados_indicadores (
        id_dado INT PRIMARY KEY AUTO_INCREMENT, indicador VARCHAR(200) NOT NULL, municipio VARCHAR(150) NOT NULL,
        ano SMALLINT UNSIGNED NOT NULL, valor DECIMAL(20,4) NOT NULL, unidade VARCHAR(80) NULL,
        fonte VARCHAR(300) NULL, criado_em TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

    SELECT COUNT(*) INTO n FROM information_schema.referential_constraints
      WHERE constraint_schema=DATABASE() AND table_name='publicacoes' AND referenced_table_name='linhas';
    SELECT COUNT(*) INTO orphaned_publications FROM publicacoes p
      LEFT JOIN linhas l ON l.id_linha=p.id_linha WHERE p.id_linha IS NOT NULL AND l.id_linha IS NULL;
    IF n=0 AND orphaned_publications=0 THEN
        ALTER TABLE publicacoes ADD CONSTRAINT fk_publicacoes_linhas FOREIGN KEY (id_linha)
            REFERENCES linhas(id_linha) ON UPDATE CASCADE ON DELETE RESTRICT;
    END IF;
END$$
DELIMITER ;

CALL oppcf_migrate_001();
DROP PROCEDURE oppcf_migrate_001;

-- Se havia publicações órfãs, corrija-as manualmente após inspeção e execute a FK abaixo:
-- ALTER TABLE publicacoes ADD CONSTRAINT fk_publicacoes_linhas FOREIGN KEY (id_linha)
-- REFERENCES linhas(id_linha) ON UPDATE CASCADE ON DELETE RESTRICT;
