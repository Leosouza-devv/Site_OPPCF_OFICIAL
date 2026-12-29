'use strict';

module.exports = {
    createUser: `INSERT INTO usuarios (nome, email, data_nascimento, senha_hash, cidade, perfil, nivel_acesso) VALUES (?, ?, ?, ?, ?, ?, 0)`,
    getUserByName: `SELECT id_usuario, nome, senha_hash, cidade, perfil, nivel_acesso, id_linha_admin, ativo FROM usuarios WHERE nome = ? LIMIT 1`,
    getUserByEmail: `SELECT id_usuario FROM usuarios WHERE email = ? LIMIT 1`,
    getUserByID: `SELECT id_usuario, nome, cidade, perfil, nivel_acesso, id_linha_admin, ativo FROM usuarios WHERE id_usuario = ? LIMIT 1`,

    createLinha: `INSERT INTO linhas (nome, resumo, pdf_path, orientador, orientandos, objetivos) VALUES (?, ?, ?, ?, ?, ?)`,
    listLinhas: `SELECT id_linha, nome, resumo, pdf_path, orientador, orientandos, objetivos FROM linhas ORDER BY nome, id_linha`,
    getLinhaByID: `SELECT id_linha, nome, resumo, pdf_path, orientador, orientandos, objetivos FROM linhas WHERE id_linha = ? LIMIT 1`,
    updateLinha: `UPDATE linhas SET nome = ?, resumo = ?, pdf_path = ?, orientador = ?, orientandos = ?, objetivos = ? WHERE id_linha = ?`,
    deleteLinha: `DELETE FROM linhas WHERE id_linha = ?`,

    createPublicacao: `INSERT INTO publicacoes (tipo, titulo, autores, resumo, abstract, pdf_path, id_linha) VALUES (?, ?, ?, ?, ?, ?, ?)`,
    listPublicacoes: `SELECT p.id_publicacao, p.tipo, p.titulo, p.autores, p.resumo, p.abstract, p.pdf_path, p.id_linha, l.nome AS linha_nome FROM publicacoes p LEFT JOIN linhas l ON l.id_linha = p.id_linha ORDER BY p.titulo, p.id_publicacao`,
    getPublicacaoByID: `SELECT p.id_publicacao, p.tipo, p.titulo, p.autores, p.resumo, p.abstract, p.pdf_path, p.id_linha, l.nome AS linha_nome FROM publicacoes p LEFT JOIN linhas l ON l.id_linha = p.id_linha WHERE p.id_publicacao = ? LIMIT 1`,
    listPublicacoesByLinha: `SELECT p.id_publicacao, p.tipo, p.titulo, p.autores, p.resumo, p.abstract, p.pdf_path, p.id_linha, l.nome AS linha_nome FROM publicacoes p LEFT JOIN linhas l ON l.id_linha = p.id_linha WHERE p.id_linha = ? ORDER BY p.titulo, p.id_publicacao`,
    updatePublicacao: `UPDATE publicacoes SET tipo = ?, titulo = ?, autores = ?, resumo = ?, abstract = ?, pdf_path = ?, id_linha = ? WHERE id_publicacao = ?`,
    deletePublicacao: `DELETE FROM publicacoes WHERE id_publicacao = ?`
};
