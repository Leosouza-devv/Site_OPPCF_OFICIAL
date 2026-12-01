'use strict';

document.addEventListener('DOMContentLoaded', async () => {
    const root = document.querySelector('[data-custom-indicators]');
    if (!root) return;
    try {
        const response = await fetch('/api/dados-indicadores', { cache: 'no-store' });
        if (!response.ok) throw new Error('Não foi possível carregar os dados.');
        const rows = await response.json();
        root.replaceChildren();
        if (!rows.length) {
            const empty = document.createElement('p'); empty.textContent = 'Nenhum dado adicional cadastrado.'; root.append(empty); return;
        }
        const table = document.createElement('table');
        const head = document.createElement('thead');
        const headerRow = document.createElement('tr');
        ['Indicador', 'Município', 'Ano', 'Valor', 'Unidade', 'Fonte'].forEach((label) => {
            const cell = document.createElement('th'); cell.scope = 'col'; cell.textContent = label; headerRow.append(cell);
        });
        head.append(headerRow);
        const body = document.createElement('tbody');
        rows.forEach((row) => {
            const tr = document.createElement('tr');
            [row.indicador, row.municipio, row.ano, row.valor, row.unidade || '', row.fonte || ''].forEach((value) => {
                const cell = document.createElement('td'); cell.textContent = String(value); tr.append(cell);
            });
            body.append(tr);
        });
        table.append(head, body); root.append(table);
    } catch (_) {
        root.textContent = 'Dados adicionais indisponíveis no momento.';
    }
});
