'use strict';

document.addEventListener('DOMContentLoaded', async () => {
    const grid = document.querySelector('[data-lines-grid]');
    if (!grid) return;
    try {
        const response = await fetch('/api/linha', { cache: 'no-store' });
        if (!response.ok) throw new Error('A API de linhas não respondeu.');
        const lines = await response.json();
        grid.replaceChildren();
        if (!lines.length) {
            const empty = document.createElement('p');
            empty.textContent = 'As linhas de pesquisa serão apresentadas aqui quando forem publicadas.';
            grid.append(empty);
            return;
        }
        lines.forEach((line) => {
            const card = document.createElement('article'); card.className = 'linha-card';
            const image = document.createElement('img');
            image.src = typeof line.imagem_url === 'string' && line.imagem_url.startsWith('/assets/') ? line.imagem_url : '/assets/imagens/LinhaDePesquisa.svg';
            image.alt = `Identificação visual: ${line.nome}`;
            const title = document.createElement('h3'); title.textContent = line.nome;
            const description = document.createElement('p'); description.textContent = line.resumo || 'Conheça esta linha de pesquisa do Observatório.';
            const link = document.createElement('a'); link.href = `/linha/${encodeURIComponent(line.id_linha)}`; link.textContent = 'Saiba mais';
            card.append(image, title, description, link); grid.append(card);
        });
    } catch (_) {
        grid.replaceChildren();
        const message = document.createElement('p');
        message.textContent = 'Não foi possível carregar as linhas de pesquisa. Tente novamente mais tarde.';
        grid.append(message);
    }
});
