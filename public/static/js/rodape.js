'use strict'

// Definindo data do ano atual para Copy
const anoAtual = new Date().getFullYear();
let dateCopy = document.getElementById('dateCopy');
dateCopy.innerHTML = anoAtual;

fetch('/api/configuracoes', { cache: 'no-store' }).then((response) => {
    if (!response.ok) throw new Error('Configurações indisponíveis');
    return response.json();
}).then((settings) => {
    document.querySelectorAll('.rodapeInstitucional p').forEach((paragraph, index) => {
        const key = ['grupo_pesquisa', 'instituicao', 'coordenacao'][index];
        const strong = paragraph.querySelector('strong');
        if (key && strong && settings[key]) paragraph.replaceChildren(strong, document.createTextNode(` ${settings[key]}`));
    });
}).catch(() => {});
