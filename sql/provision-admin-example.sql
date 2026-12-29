-- Exemplo. Substitua todos os placeholders antes de executar.
-- Gere o hash com: node scripts/hash-password.cjs
-- Nunca coloque a senha em texto puro neste arquivo.
INSERT INTO usuarios
    (nome, email, data_nascimento, senha_hash, cidade, perfil, nivel_acesso, id_linha_admin, ativo)
VALUES
    ('PREENCHER_NOME', 'PREENCHER_EMAIL', 'AAAA-MM-DD', 'PREENCHER_HASH_SCRYPT', 'PREENCHER_CIDADE', NULL, 1, NULL, 1);
