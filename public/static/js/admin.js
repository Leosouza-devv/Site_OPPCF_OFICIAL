'use strict';

document.addEventListener('DOMContentLoaded', () => {
    const root = document.querySelector('[data-admin-level]');
    if (!root) return;
    const isGeneral = root.dataset.generalAdmin === 'true';
    const feedback = document.querySelector('[data-admin-feedback]');
    const lineSelect = document.querySelector('[data-line-select]');
    const message = (text, error = false) => { feedback.textContent = text; feedback.classList.toggle('error', error); };

    async function api(url, options = {}) {
        const response = await fetch(url, { credentials: 'same-origin', ...options, headers: { ...(options.body && !(options.body instanceof FormData) ? { 'Content-Type': 'application/json' } : {}), ...(options.headers || {}) } });
        if (!response.ok) {
            let text = 'Não foi possível concluir a operação.';
            try { text = (await response.json()).error || text; } catch (_) {}
            throw new Error(text);
        }
        return response.status === 204 ? null : response.json();
    }
    const formObject = (form) => Object.fromEntries(new FormData(form).entries());
    function setForm(form, data) {
        for (const [key, value] of Object.entries(data)) {
            const field = form.elements.namedItem(key);
            if (field) field.value = field.type === 'date' && value ? String(value).slice(0, 10) : (value ?? '');
        }
        if (form.matches('[data-event-form]')) {
            const imageForm = document.querySelector('[data-event-image-form]');
            if (imageForm) imageForm.elements.id_evento.value = data.id_evento || '';
            if (data.id_evento) refreshEventImages(data.id_evento).catch((error) => message(error.message, true));
        }
    }
    function addRecord(container, title, description, onEdit, onDelete, actionLabel = 'Excluir') {
        const card = document.createElement('article'); card.className = 'admin-record';
        const main = document.createElement('div'); main.className = 'admin-record-main';
        const heading = document.createElement('strong'); heading.textContent = title;
        const summary = document.createElement('p'); summary.textContent = description || '';
        main.append(heading, summary);
        const actions = document.createElement('div'); actions.className = 'admin-record-actions';
        if (onEdit) { const edit = document.createElement('button'); edit.type = 'button'; edit.textContent = 'Editar'; edit.addEventListener('click', onEdit); actions.append(edit); }
        if (onDelete) { const remove = document.createElement('button'); remove.type = 'button'; remove.dataset.delete = ''; remove.textContent = actionLabel; remove.addEventListener('click', onDelete); actions.append(remove); }
        card.append(main, actions); container.append(card);
    }
    function empty(container, text) {
        if (!container.children.length) { const node = document.createElement('p'); node.className = 'admin-empty'; node.textContent = text; container.append(node); }
    }

    async function refreshEvents() {
        const form = document.querySelector('[data-event-form]'), list = document.querySelector('[data-event-list]');
        if (!isGeneral || !form || !list) return;
        list.replaceChildren();
        const rows = await api('/api/admin/eventos');
        rows.forEach((row) => addRecord(list, `${row.titulo} · ${row.status}`, `${row.data_evento}${row.horario ? ` · ${row.horario}` : ''} · ${row.local || 'Local não informado'}`, () => setForm(form, row), async () => {
            if (!window.confirm(`Excluir o evento “${row.titulo}” e suas imagens?`)) return;
            try { await api(`/api/eventos/${row.id_evento}`, { method: 'DELETE' }); await refreshEvents(); document.querySelector('[data-event-image-list]')?.replaceChildren(); message('Evento excluído.'); }
            catch (error) { message(error.message, true); }
        }));
        empty(list, 'Nenhum evento cadastrado.');
    }
    async function refreshEventImages(eventId) {
        const container = document.querySelector('[data-event-image-list]');
        if (!container || !eventId) return;
        const rows = await api(`/api/admin/eventos/${eventId}/imagens`); container.replaceChildren();
        rows.forEach((image) => {
            const card = document.createElement('article'); card.className = 'admin-record';
            const img = document.createElement('img'); img.src = image.caminho; img.alt = image.nome_original; img.loading = 'lazy'; img.style.maxWidth = '180px'; img.style.maxHeight = '120px';
            const label = document.createElement('span'); label.textContent = `${image.nome_original} · ${Math.ceil(image.tamanho_bytes / 1024)} KB`;
            const remove = document.createElement('button'); remove.type = 'button'; remove.textContent = 'Remover imagem';
            remove.addEventListener('click', async () => {
                if (!window.confirm('Remover esta imagem?')) return;
                try { await api(`/api/eventos/${eventId}/imagens/${image.id_imagem}`, { method: 'DELETE' }); await refreshEventImages(eventId); await refreshEvents(); message('Imagem removida.'); }
                catch (error) { message(error.message, true); }
            });
            card.append(img, label, remove); container.append(card);
        });
        empty(container, 'Nenhuma imagem cadastrada para este evento.');
    }
    async function refreshIndicators() {
        const form = document.querySelector('[data-indicator-form]'), list = document.querySelector('[data-indicator-list]');
        if (!isGeneral || !form || !list) return;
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
        if (!document.querySelector('[data-line-edit-form]') || !lineSelect?.value) return;
        setForm(document.querySelector('[data-line-edit-form]'), await api(`/api/linha/${lineSelect.value}`));
    }
    async function refreshPublications() {
        const form = document.querySelector('[data-publication-form]'), list = document.querySelector('[data-publication-list]');
        if (!form || !list) return;
        list.replaceChildren();
        const lineId = form.elements.id_linha.value;
        if (!lineId) return empty(list, 'Selecione uma linha para ver publicações.');
        const rows = await api(`/api/admin/linha/${lineId}/publicacoes`);
        rows.forEach((row) => addRecord(list, `${row.titulo} · ${row.status}`, `${row.tipo} · ${row.autores}`, () => setForm(form, row), async () => {
            if (!window.confirm(`Excluir a publicação “${row.titulo}”?`)) return;
            try { await api(`/api/publicacao/${row.id_publicacao}`, { method: 'DELETE' }); await refreshPublications(); message('Publicação excluída.'); }
            catch (error) { message(error.message, true); }
        }));
        empty(list, 'Nenhuma publicação cadastrada nesta linha.');
    }
    async function refreshAdminUsers() {
        if (!isGeneral) return;
        const select = document.querySelector('[data-admin-user-select]'), list = document.querySelector('[data-admin-user-list]');
        if (!select || !list) return;
        const rows = await api('/api/admin/usuarios'), previous = select.value;
        select.replaceChildren(...rows.map((user) => {
            const option = document.createElement('option'); option.value = user.id_usuario;
            option.textContent = `${user.nome} · ${user.email} · ${user.ativo ? 'ativo' : 'desativado'}`;
            option.dataset.role = Number(user.nivel_acesso) === 1 ? 'general' : user.id_linha_admin ? 'line' : 'common';
            option.dataset.lineId = user.id_linha_admin || ''; return option;
        }));
        if ([...select.options].some((option) => option.value === previous)) select.value = previous;
        syncAdminRoleForm(); list.replaceChildren();
        rows.forEach((user) => addRecord(list, user.nome, `${user.email} · ${user.nivel_acesso === 1 ? 'Administrador geral' : user.id_linha_admin ? `Administrador: ${user.linha_nome || `linha ${user.id_linha_admin}`}` : 'Usuário comum'} · ${user.ativo ? 'Ativo' : 'Desativado'}`, () => { select.value = String(user.id_usuario); syncAdminRoleForm(); }, async () => {
            const active = !Boolean(user.ativo);
            if (!window.confirm(`${active ? 'Reativar' : 'Desativar'} a conta de ${user.nome}?`)) return;
            try { await api(`/api/admin/usuarios/${user.id_usuario}/ativo`, { method: 'PUT', body: JSON.stringify({ ativo: active }) }); await refreshAdminUsers(); message('Status da conta atualizado.'); }
            catch (error) { message(error.message, true); }
        }, user.ativo ? 'Desativar' : 'Reativar'));
        empty(list, 'Nenhuma conta cadastrada.');
    }
    async function refreshOverview() {
        const grid = document.querySelector('[data-overview-grid]');
        if (!grid) return;
        const data = await api('/api/admin/overview'); grid.replaceChildren();
        const labels = [['Linhas', data.linhas], ['Publicações', data.publicacoes], ...(isGeneral ? [['Eventos', data.eventos]] : [])];
        labels.forEach(([label, values]) => {
            const card = document.createElement('article'); card.className = 'admin-overview-card';
            const title = document.createElement('h3'); title.textContent = label;
            const total = document.createElement('strong'); total.textContent = String(values.total);
            const detail = document.createElement('p'); detail.textContent = `${values.publicadas} publicados · ${values.rascunhos} rascunhos`;
            card.append(title, total, detail); grid.append(card);
        });
    }
    async function refreshSiteSettings() {
        const form = document.querySelector('[data-site-settings-form]');
        if (form) setForm(form, await api('/api/admin/configuracoes'));
    }
    function syncAdminRoleForm() {
        const select = document.querySelector('[data-admin-user-select]'), option = select?.selectedOptions[0];
        const role = document.querySelector('[data-admin-role]'), line = document.querySelector('[data-admin-user-line]');
        if (!option || !role || !line) return;
        role.value = option.dataset.role || 'common'; if (option.dataset.lineId) line.value = option.dataset.lineId;
        line.hidden = role.value !== 'line';
    }

    document.querySelectorAll('[data-admin-tab]').forEach((tab) => tab.addEventListener('click', () => {
        document.querySelectorAll('[data-admin-tab]').forEach((item) => { const active = item === tab; item.classList.toggle('active', active); item.setAttribute('aria-selected', String(active)); });
        document.querySelectorAll('[data-admin-panel]').forEach((panel) => { panel.hidden = panel.dataset.adminPanel !== tab.dataset.adminTab; panel.classList.toggle('active', !panel.hidden); });
    }));
    document.querySelector('[data-event-form]')?.addEventListener('submit', async (event) => {
        event.preventDefault(); const form = event.currentTarget, data = formObject(form), id = data.id_evento; delete data.id_evento;
        try { const saved = await api(id ? `/api/eventos/${id}` : '/api/eventos', { method: id ? 'PUT' : 'POST', body: JSON.stringify(data) }); form.reset(); if (saved?.id_evento) setForm(form, saved); await refreshEvents(); message('Evento salvo.'); }
        catch (error) { message(error.message, true); }
    });
    document.querySelector('[data-event-reset]')?.addEventListener('click', () => { document.querySelector('[data-event-form]')?.reset(); document.querySelector('[data-event-image-form]')?.reset(); document.querySelector('[data-event-image-list]')?.replaceChildren(); });
    document.querySelector('[data-event-image-form]')?.addEventListener('submit', async (event) => {
        event.preventDefault(); const form = event.currentTarget, id = form.elements.id_evento.value, file = form.elements.imagem.files[0];
        if (!id) return message('Salve ou selecione um evento antes de enviar imagens.', true);
        if (!file) return message('Selecione uma imagem.', true);
        const data = new FormData(); data.append('imagem', file);
        try { await api(`/api/eventos/${id}/imagens`, { method: 'POST', body: data }); form.reset(); form.elements.id_evento.value = id; await refreshEventImages(id); await refreshEvents(); message('Imagem enviada.'); }
        catch (error) { message(error.message, true); }
    });
    document.querySelector('[data-indicator-form]')?.addEventListener('submit', async (event) => {
        event.preventDefault(); const form = event.currentTarget, data = formObject(form), id = data.id_dado; delete data.id_dado;
        try { await api(id ? `/api/dados-indicadores/${id}` : '/api/dados-indicadores', { method: id ? 'PUT' : 'POST', body: JSON.stringify(data) }); form.reset(); await refreshIndicators(); message('Dado salvo.'); }
        catch (error) { message(error.message, true); }
    });
    document.querySelector('[data-indicator-reset]')?.addEventListener('click', () => document.querySelector('[data-indicator-form]')?.reset());
    document.querySelector('[data-line-create-form]')?.addEventListener('submit', async (event) => {
        event.preventDefault();
        try { await api('/api/linha', { method: 'POST', body: JSON.stringify(formObject(event.currentTarget)) }); message('Linha criada. Atualize o painel para selecioná-la.'); event.currentTarget.reset(); }
        catch (error) { message(error.message, true); }
    });
    lineSelect?.addEventListener('change', async () => { try { await refreshLine(); await refreshPublications(); } catch (error) { message(error.message, true); } });
    document.querySelector('[data-line-edit-form]')?.addEventListener('submit', async (event) => {
        event.preventDefault();
        try { await api(`/api/linha/${lineSelect.value}`, { method: 'PUT', body: JSON.stringify(formObject(event.currentTarget)) }); message('Linha atualizada.'); }
        catch (error) { message(error.message, true); }
    });
    document.querySelector('[data-line-delete]')?.addEventListener('click', async () => {
        if (!window.confirm('Excluir esta linha? Linhas com publicações relacionadas não poderão ser removidas.')) return;
        try { await api(`/api/linha/${lineSelect.value}`, { method: 'DELETE' }); window.location.reload(); }
        catch (error) { message(error.message, true); }
    });
    const publicationForm = document.querySelector('[data-publication-form]');
    if (publicationForm) {
        if (!isGeneral && lineSelect?.value) publicationForm.elements.id_linha.value = lineSelect.value;
        publicationForm.elements.id_linha?.addEventListener('change', refreshPublications);
        publicationForm.addEventListener('submit', async (event) => {
            event.preventDefault(); const data = formObject(publicationForm), id = data.id_publicacao; delete data.id_publicacao;
            try { await api(id ? `/api/publicacao/${id}` : '/api/publicacao', { method: id ? 'PUT' : 'POST', body: JSON.stringify(data) }); publicationForm.reset(); if (!isGeneral && lineSelect?.value) publicationForm.elements.id_linha.value = lineSelect.value; await refreshPublications(); message('Publicação salva.'); }
            catch (error) { message(error.message, true); }
        });
        document.querySelector('[data-publication-reset]')?.addEventListener('click', () => { publicationForm.reset(); if (!isGeneral && lineSelect?.value) publicationForm.elements.id_linha.value = lineSelect.value; });
    }
    document.querySelector('[data-admin-user-select]')?.addEventListener('change', syncAdminRoleForm);
    document.querySelector('[data-admin-role]')?.addEventListener('change', syncAdminRoleForm);
    document.querySelector('[data-admin-user-form]')?.addEventListener('submit', async (event) => {
        event.preventDefault(); const form = event.currentTarget, userID = form.elements.userID.value, role = form.elements.role.value;
        try { await api(`/api/admin/usuarios/${userID}/permissao`, { method: 'PUT', body: JSON.stringify({ role, id_linha: form.elements.id_linha.value }) }); await refreshAdminUsers(); message('Permissão atualizada.'); }
        catch (error) { message(error.message, true); }
    });
    document.querySelector('[data-site-settings-form]')?.addEventListener('submit', async (event) => {
        event.preventDefault();
        try { await api('/api/admin/configuracoes', { method: 'PUT', body: JSON.stringify(formObject(event.currentTarget)) }); message('Informações institucionais salvas.'); }
        catch (error) { message(error.message, true); }
    });

    Promise.all([refreshOverview(), refreshEvents(), refreshIndicators(), refreshLine(), refreshPublications(), refreshAdminUsers(), isGeneral ? refreshSiteSettings() : Promise.resolve()]).catch((error) => message(error.message, true));
});
