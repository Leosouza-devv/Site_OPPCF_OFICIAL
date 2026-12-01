'use strict';

document.addEventListener('DOMContentLoaded', () => {
    const root = document.querySelector('[data-admin-level]');
    if (!root) return;
    const isGeneral = root.dataset.generalAdmin === 'true';
    const feedback = document.querySelector('[data-admin-feedback]');
    const lineSelect = document.querySelector('[data-line-select]');

    function message(text, error = false) {
        feedback.textContent = text;
        feedback.classList.toggle('error', error);
    }

    async function api(url, options = {}) {
        const response = await fetch(url, { credentials: 'same-origin', ...options, headers: { ...(options.body ? { 'Content-Type': 'application/json' } : {}), ...(options.headers || {}) } });
        if (!response.ok) {
            let text = 'Não foi possível concluir a operação.';
            try { text = (await response.json()).error || text; } catch (_) { /* resposta sem JSON */ }
            throw new Error(text);
        }
        return response.status === 204 ? null : response.json();
    }

    function formObject(form) {
        return Object.fromEntries(new FormData(form).entries());
    }

    function setForm(form, data) {
        for (const [key, value] of Object.entries(data)) {
            const field = form.elements.namedItem(key);
            if (field) field.value = field.type === 'date' && value ? String(value).slice(0, 10) : (value ?? '');
        }
    }

    function addRecord(container, title, description, onEdit, onDelete) {
        const card = document.createElement('article');
        card.className = 'admin-record';
        const main = document.createElement('div');
        main.className = 'admin-record-main';
        const heading = document.createElement('strong');
        heading.textContent = title;
        const summary = document.createElement('p');
        summary.textContent = description || '';
        main.append(heading, summary);
        const actions = document.createElement('div');
        actions.className = 'admin-record-actions';
        const edit = document.createElement('button');
        edit.type = 'button'; edit.textContent = 'Editar'; edit.addEventListener('click', onEdit);
        const remove = document.createElement('button');
        remove.type = 'button'; remove.dataset.delete = ''; remove.textContent = 'Excluir'; remove.addEventListener('click', onDelete);
        actions.append(edit, remove);
        card.append(main, actions);
        container.append(card);
    }

    function empty(container, text) {
        if (!container.children.length) {
            const node = document.createElement('p'); node.className = 'admin-empty'; node.textContent = text; container.append(node);
        }
    }

    async function refreshEvents() {
        const form = document.querySelector('[data-event-form]');
        const list = document.querySelector('[data-event-list]');
        if (!form || !list) return;
        list.replaceChildren();
        const events = await api('/api/eventos');
        events.forEach((event) => addRecord(list, event.titulo, `${event.data_evento}${event.horario ? ` · ${event.horario}` : ''} · ${event.local || 'Local não informado'}`, () => setForm(form, event), async () => {
            if (!window.confirm('Excluir este evento?')) return;
            try { await api(`/api/eventos/${event.id_evento}`, { method: 'DELETE' }); await refreshEvents(); message('Evento excluído.'); }
            catch (error) { message(error.message, true); }
        }));
        empty(list, 'Nenhum evento cadastrado.');
    }

    async function refreshIndicators() {
        const form = document.querySelector('[data-indicator-form]');
        const list = document.querySelector('[data-indicator-list]');
        if (!form || !list) return;
        list.replaceChildren();
        const rows = await api('/api/dados-indicadores');
        rows.forEach((row) => addRecord(list, row.indicador, `${row.municipio} · ${row.ano} · ${row.valor}${row.unidade ? ` ${row.unidade}` : ''} · ${row.fonte || 'Fonte não informada'}`, () => setForm(form, row), async () => {
            if (!window.confirm('Excluir este dado?')) return;
            try { await api(`/api/dados-indicadores/${row.id_dado}`, { method: 'DELETE' }); await refreshIndicators(); message('Dado excluído.'); }
            catch (error) { message(error.message, true); }
        }));
        empty(list, 'Nenhum dado cadastrado.');
    }

    async function refreshLine() {
        const form = document.querySelector('[data-line-edit-form]');
        if (!form || !lineSelect?.value) return;
        const line = await api(`/api/linha/${lineSelect.value}`);
        setForm(form, line);
    }

    async function refreshPublications() {
        const form = document.querySelector('[data-publication-form]');
        const list = document.querySelector('[data-publication-list]');
        if (!form || !list) return;
        list.replaceChildren();
        const lineId = isGeneral ? form.elements.id_linha.value : form.elements.id_linha.value;
        if (!lineId) return empty(list, 'Selecione uma linha para ver publicações.');
        const rows = await api(`/api/linha/${lineId}/publicacoes`);
        rows.forEach((row) => addRecord(list, row.titulo, `${row.tipo} · ${row.autores}`, () => setForm(form, row), async () => {
            if (!window.confirm('Excluir esta publicação?')) return;
            try { await api(`/api/publicacao/${row.id_publicacao}`, { method: 'DELETE' }); await refreshPublications(); message('Publicação excluída.'); }
            catch (error) { message(error.message, true); }
        }));
        empty(list, 'Nenhuma publicação cadastrada nesta linha.');
    }

    document.querySelectorAll('[data-admin-tab]').forEach((tab) => tab.addEventListener('click', () => {
        document.querySelectorAll('[data-admin-tab]').forEach((item) => {
            const active = item === tab;
            item.classList.toggle('active', active);
            item.setAttribute('aria-selected', String(active));
        });
        document.querySelectorAll('[data-admin-panel]').forEach((panel) => {
            panel.hidden = panel.dataset.adminPanel !== tab.dataset.adminTab;
            panel.classList.toggle('active', !panel.hidden);
        });
    }));

    document.querySelector('[data-event-form]')?.addEventListener('submit', async (event) => {
        event.preventDefault();
        const form = event.currentTarget; const data = formObject(form); const id = data.id_evento; delete data.id_evento;
        try { await api(id ? `/api/eventos/${id}` : '/api/eventos', { method: id ? 'PUT' : 'POST', body: JSON.stringify(data) }); form.reset(); await refreshEvents(); message('Evento salvo.'); }
        catch (error) { message(error.message, true); }
    });
    document.querySelector('[data-event-reset]')?.addEventListener('click', () => document.querySelector('[data-event-form]').reset());

    document.querySelector('[data-indicator-form]')?.addEventListener('submit', async (event) => {
        event.preventDefault();
        const form = event.currentTarget; const data = formObject(form); const id = data.id_dado; delete data.id_dado;
        try { await api(id ? `/api/dados-indicadores/${id}` : '/api/dados-indicadores', { method: id ? 'PUT' : 'POST', body: JSON.stringify(data) }); form.reset(); await refreshIndicators(); message('Dado salvo.'); }
        catch (error) { message(error.message, true); }
    });
    document.querySelector('[data-indicator-reset]')?.addEventListener('click', () => document.querySelector('[data-indicator-form]').reset());

    document.querySelector('[data-line-create-form]')?.addEventListener('submit', async (event) => {
        event.preventDefault();
        try { await api('/api/linha', { method: 'POST', body: JSON.stringify(formObject(event.currentTarget)) }); message('Linha criada. Atualize a página para selecioná-la.'); event.currentTarget.reset(); }
        catch (error) { message(error.message, true); }
    });
    lineSelect?.addEventListener('change', async () => {
        try { await refreshLine(); await refreshPublications(); } catch (error) { message(error.message, true); }
    });
    document.querySelector('[data-line-edit-form]')?.addEventListener('submit', async (event) => {
        event.preventDefault();
        try { await api(`/api/linha/${lineSelect.value}`, { method: 'PUT', body: JSON.stringify(formObject(event.currentTarget)) }); message('Linha atualizada.'); }
        catch (error) { message(error.message, true); }
    });
    document.querySelector('[data-line-delete]')?.addEventListener('click', async () => {
        if (!window.confirm('Excluir esta linha? Linhas relacionadas a publicações não podem ser excluídas.')) return;
        try { await api(`/api/linha/${lineSelect.value}`, { method: 'DELETE' }); message('Linha excluída. Recarregue a página para atualizar a lista.'); }
        catch (error) { message(error.message, true); }
    });

    const publicationForm = document.querySelector('[data-publication-form]');
    if (publicationForm) {
        if (!isGeneral && lineSelect?.value) publicationForm.elements.id_linha.value = lineSelect.value;
        publicationForm.elements.id_linha?.addEventListener('change', refreshPublications);
        publicationForm.addEventListener('submit', async (event) => {
            event.preventDefault();
            const data = formObject(publicationForm); const id = data.id_publicacao; delete data.id_publicacao;
            try { await api(id ? `/api/publicacao/${id}` : '/api/publicacao', { method: id ? 'PUT' : 'POST', body: JSON.stringify(data) }); publicationForm.reset(); if (!isGeneral && lineSelect?.value) publicationForm.elements.id_linha.value = lineSelect.value; await refreshPublications(); message('Publicação salva.'); }
            catch (error) { message(error.message, true); }
        });
        document.querySelector('[data-publication-reset]')?.addEventListener('click', () => { publicationForm.reset(); if (!isGeneral && lineSelect?.value) publicationForm.elements.id_linha.value = lineSelect.value; });
    }

    Promise.all([refreshEvents(), refreshIndicators(), refreshLine(), refreshPublications()]).catch((error) => message(error.message, true));
});
