'use strict';

document.addEventListener('DOMContentLoaded', async () => {
    const cards = [...document.querySelectorAll('.linhas-pesquisa-grid .linha-card')];
    if (!cards.length) return;
    try {
        const response = await fetch('/api/linha', { cache: 'no-store' });
        if (!response.ok) throw new Error('API indisponível');
        const lines = await response.json();
        cards.forEach((card, index) => {
            const line = lines[index];
            if (!line) { card.remove(); return; }
            card.querySelector('h3').textContent = line.nome;
            const summary = card.querySelector('p');
            if (line.resumo) summary.textContent = line.resumo;
            const link = card.querySelector('a');
            link.href = `/linha/${line.id_linha}`;
        });
        if (!lines.length) {
            const empty = document.createElement('p');
            empty.textContent = 'As linhas de pesquisa serão publicadas nesta seção quando forem cadastradas.';
            cards[0].parentElement.replaceChildren(empty);
        }
    } catch (_) {
        cards.forEach((card) => card.querySelector('a')?.removeAttribute('href'));
    }
});
