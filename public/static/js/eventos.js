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
            const images = (event.galeria || []).map((image) => `<img class="evento-imagem" src="${escapeHtml(image.caminho)}" alt="Registro do evento ${escapeHtml(event.titulo)}" loading="lazy">`).join('');
            const cover = event.imagem_url && !event.galeria?.some((image) => image.caminho === event.imagem_url) ? `<img class="evento-imagem" src="${escapeHtml(event.imagem_url)}" alt="Registro do evento ${escapeHtml(event.titulo)}" loading="lazy">` : '';
            return `<article class="evento-card">${cover}${images}<div class="evento-data"><span>${escapeHtml(formattedDate)}</span>${event.horario ? `<span>${escapeHtml(event.horario)}</span>` : ''}</div><div class="evento-detalhes"><h3>${escapeHtml(event.titulo)}</h3><p>${escapeHtml(event.descricao)}</p>${event.local ? `<p class="evento-local"><strong>Local:</strong> ${escapeHtml(event.local)}</p>` : ''}${event.organizacao ? `<p><strong>Organização:</strong> ${escapeHtml(event.organizacao)}</p>` : ''}${event.participantes ? `<p><strong>Participantes:</strong> ${escapeHtml(event.participantes)}</p>` : ''}${link}</div></article>`;
        }).join('');
    };
    fetch('/api/eventos', { cache: 'no-store' }).then(async (response) => {
        if (!response.ok) throw new Error('Falha na API');
        const rows = await response.json();
        const enriched = await Promise.all(rows.map(async (event) => {
            try {
                const galleryResponse = await fetch(`/api/eventos/${event.id_evento}/imagens`, { cache: 'no-store' });
                return { ...event, galeria: galleryResponse.ok ? await galleryResponse.json() : [] };
            } catch (_) { return { ...event, galeria: [] }; }
        }));
        render(enriched);
    }).catch(() => {
        count.textContent = 'Indisponível';
        list.innerHTML = '<article class="evento-vazio"><h3>Agenda indisponível</h3><p>Não foi possível carregar os eventos. Tente novamente mais tarde.</p></article>';
    });
})();
