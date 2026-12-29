'use strict';

(() => {
    const list = document.querySelector('[data-event-list]');
    if (!list) return;
    const count = document.querySelector('[data-event-count]');
    const escapeHtml = (value) => String(value ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
    const render = (events) => {
        count.textContent = `${events.length} ${events.length === 1 ? 'evento' : 'eventos'}`;
        if (!events.length) {
            list.innerHTML = '<article class="evento-vazio"><h3>Nenhum evento cadastrado</h3><p>Quando uma atividade for adicionada pela administração, as informações aparecerão aqui.</p></article>';
            return;
        }
        list.innerHTML = events.map((event) => {
            const day = String(event.data_evento).slice(0, 10);
            const date = new Date(`${day}T00:00:00Z`);
            const formattedDate = new Intl.DateTimeFormat('pt-BR', { day: '2-digit', month: 'long', year: 'numeric', timeZone: 'UTC' }).format(date);
            const link = event.link && /^https?:\/\//i.test(event.link) ? `<a class="evento-link" href="${escapeHtml(event.link)}" target="_blank" rel="noopener noreferrer">Acessar link</a>` : '';
            return `<article class="evento-card"><div class="evento-data"><span>${escapeHtml(formattedDate)}</span>${event.horario ? `<span>${escapeHtml(event.horario)}</span>` : ''}</div><div class="evento-detalhes"><h3>${escapeHtml(event.titulo)}</h3><p>${escapeHtml(event.descricao)}</p>${event.local ? `<p class="evento-local"><strong>Local:</strong> ${escapeHtml(event.local)}</p>` : ''}${link}</div></article>`;
        }).join('');
    };
    fetch('/api/eventos', { cache: 'no-store' }).then(async (response) => {
        if (!response.ok) throw new Error('Falha na API');
        render(await response.json());
    }).catch(() => {
        count.textContent = 'Indisponível';
        list.innerHTML = '<article class="evento-vazio"><h3>Agenda indisponível</h3><p>Não foi possível carregar os eventos. Tente novamente mais tarde.</p></article>';
    });
})();
