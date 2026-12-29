'use strict';

(() => {
    let currentUser = null;
    const EMPTY = 'Não informado';
    const PROFILE_LABELS = {
        comunidade: 'Cidadão / Comunidade Geral',
        estudante: 'Estudante',
        pesquisador: 'Pesquisador / Professor',
        'gestor-publico': 'Gestor Público'
    };

    function showFeedback(node, message, isError) {
        if (!node) return;
        node.textContent = message;
        node.classList.toggle('erro', Boolean(isError));
        node.classList.toggle('sucesso', Boolean(message) && !isError);
    }

    function fieldError(input, message) {
        if (!input) return;
        const group = input.closest('.form-group');
        let hint = group && group.querySelector('.mensagem-campo');
        if (group && !hint && message) {
            hint = document.createElement('small');
            hint.className = 'mensagem-campo';
            hint.id = `${input.id}-erro`;
            group.append(hint);
        }
        input.classList.toggle('campo-invalido', Boolean(message));
        if (message) {
            hint.textContent = message;
            input.setAttribute('aria-invalid', 'true');
            input.setAttribute('aria-describedby', hint.id);
        } else {
            hint?.remove();
            input.removeAttribute('aria-invalid');
            input.removeAttribute('aria-describedby');
        }
    }

    function updateHeader() {
        document.querySelectorAll('[data-user-root]').forEach((root) => {
            const access = root.querySelector('[data-user-access]');
            const auth = root.querySelector('[data-user-auth]');
            const adminLink = root.querySelector('[data-admin-link]');
            if (access) access.hidden = Boolean(currentUser);
            if (auth) auth.hidden = !currentUser;
            if (adminLink) adminLink.hidden = !currentUser || Number(currentUser.nivel_acesso) < 1;
            if (!currentUser) return;
            const firstName = root.querySelector('[data-user-name]');
            const name = root.querySelector('[data-profile-name]');
            const initial = root.querySelector('[data-user-initial]');
            const city = root.querySelector('[data-profile-city]');
            const profile = root.querySelector('[data-profile-type]');
            if (firstName) firstName.textContent = currentUser.nome.split(/\s+/)[0];
            if (name) name.textContent = currentUser.nome;
            if (initial) initial.textContent = currentUser.nome.trim().charAt(0).toLocaleUpperCase('pt-BR');
            if (city) city.textContent = currentUser.cidade || EMPTY;
            if (profile) profile.textContent = PROFILE_LABELS[currentUser.perfil] || currentUser.perfil || EMPTY;
        });
    }

    function closeMenus() {
        document.querySelectorAll('[data-profile-menu]').forEach((menu) => { menu.hidden = true; });
        document.querySelectorAll('[data-profile-toggle]').forEach((button) => button.setAttribute('aria-expanded', 'false'));
    }

    function bindProfileMenu() {
        document.querySelectorAll('[data-profile-toggle]').forEach((button) => {
            button.addEventListener('click', (event) => {
                event.stopPropagation();
                const menu = button.parentElement.querySelector('[data-profile-menu]');
                const shouldOpen = menu.hidden;
                closeMenus();
                menu.hidden = !shouldOpen;
                button.setAttribute('aria-expanded', String(shouldOpen));
            });
        });
        document.addEventListener('click', (event) => {
            if (!event.target.closest('[data-user-root]')) closeMenus();
        });
        document.addEventListener('keydown', (event) => { if (event.key === 'Escape') closeMenus(); });
        document.querySelectorAll('[data-user-logout]').forEach((button) => button.addEventListener('click', async () => {
            try { await fetch('/api/logout', { method: 'POST', credentials: 'same-origin' }); } catch (_) { /* continua o logout visual */ }
            currentUser = null;
            closeMenus();
            updateHeader();
            window.location.assign('/');
        }));
    }

    async function readApiError(response) {
        try {
            const body = await response.json();
            return body.error || 'Não foi possível concluir a solicitação.';
        } catch (_) { return 'Não foi possível conectar ao servidor.'; }
    }

    function bindAccessForms() {
        const registration = document.querySelector('[data-register-form]');
        if (registration) {
            const feedback = document.querySelector('[data-register-feedback]');
            registration.querySelectorAll('input, select').forEach((input) => {
                input.addEventListener('input', () => fieldError(input, ''));
                input.addEventListener('change', () => fieldError(input, ''));
            });
            registration.addEventListener('submit', async (event) => {
                event.preventDefault();
                showFeedback(feedback, '', false);
                const nome = registration.elements.nome.value.trim();
                const email = registration.elements.email.value.trim();
                const dataNascimento = registration.elements.data_nascimento.value;
                const cidade = registration.elements.cidade.value.trim();
                const password = registration.elements.password.value;
                const confirm = registration.elements.confirmar_senha.value;
                const perfil = registration.elements.perfil.value;
                const consent = registration.elements.aceite_termos.checked;
                let valid = true;
                [[registration.elements.nome, nome], [registration.elements.email, email], [registration.elements.data_nascimento, dataNascimento], [registration.elements.cidade, cidade], [registration.elements.password, password], [registration.elements.confirmar_senha, confirm]].forEach(([input, value]) => {
                    const message = value ? '' : 'Este campo é obrigatório.';
                    fieldError(input, message);
                    if (message) valid = false;
                });
                if (nome.length > 45) { fieldError(registration.elements.nome, 'Use até 45 caracteres.'); valid = false; }
                if (email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) { fieldError(registration.elements.email, 'Informe um e-mail válido.'); valid = false; }
                const [birthYear, birthMonth, birthDay] = dataNascimento.split('-').map(Number);
                const birthDate = new Date(birthYear, birthMonth - 1, birthDay);
                const today = new Date(); today.setHours(0, 0, 0, 0);
                if (!/^\d{4}-\d{2}-\d{2}$/.test(dataNascimento) || Number.isNaN(birthDate.getTime()) || birthDate > today || birthDate.getFullYear() !== birthYear || birthDate.getMonth() !== birthMonth - 1 || birthDate.getDate() !== birthDay) {
                    fieldError(registration.elements.data_nascimento, 'Informe uma data de nascimento válida.'); valid = false;
                }
                if (cidade.length > 100) { fieldError(registration.elements.cidade, 'Use até 100 caracteres.'); valid = false; }
                if (password.length < 8) { fieldError(registration.elements.password, 'A senha deve ter pelo menos 8 caracteres.'); valid = false; }
                if (confirm && confirm !== password) { fieldError(registration.elements.confirmar_senha, 'As senhas não coincidem.'); valid = false; }
                if (!consent) { showFeedback(feedback, 'Leia e aceite os termos para continuar.', true); valid = false; }
                if (!valid) return;

                try {
                    const response = await fetch('/api/user', {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json' },
                        credentials: 'same-origin',
                        body: JSON.stringify({ nome, email, data_nascimento: dataNascimento, cidade, password, perfil })
                    });
                    if (!response.ok) { showFeedback(feedback, await readApiError(response), true); return; }
                    currentUser = await response.json();
                    registration.reset();
                    updateHeader();
                    showFeedback(feedback, 'Conta criada com sucesso.', false);
                } catch (_) { showFeedback(feedback, 'Não foi possível conectar ao servidor. Tente novamente.', true); }
            });
        }

        const login = document.querySelector('[data-login-form]');
        if (login) {
            const feedback = document.querySelector('[data-login-feedback]');
            login.addEventListener('submit', async (event) => {
                event.preventDefault();
                showFeedback(feedback, '', false);
                const nomeInput = login.elements.login_nome;
                const passwordInput = login.elements.login_senha;
                const nome = nomeInput.value.trim();
                fieldError(nomeInput, nome ? '' : 'Informe seu nome.');
                fieldError(passwordInput, passwordInput.value ? '' : 'Informe sua senha.');
                if (!nome || !passwordInput.value) return;
                try {
                    const response = await fetch('/api/login', {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json' },
                        credentials: 'same-origin',
                        body: JSON.stringify({ nome, password: passwordInput.value })
                    });
                    if (!response.ok) { showFeedback(feedback, await readApiError(response), true); return; }
                    currentUser = await response.json();
                    updateHeader();
                    showFeedback(feedback, 'Login realizado.', false);
                    window.location.assign('/');
                } catch (_) { showFeedback(feedback, 'Não foi possível conectar ao servidor. Tente novamente.', true); }
            });
        }

        if (new URLSearchParams(window.location.search).get('tab') === 'cadastro') {
            document.querySelector('[data-tab="cadastro"]')?.click();
        }
    }

    async function initialize() {
        // Remove cadastros e credenciais do fluxo demonstrativo local anterior.
        try { localStorage.removeItem('oppcf_demo_users_v1'); } catch (_) { /* armazenamento indisponível */ }
        try { sessionStorage.removeItem('oppcf_demo_session_v1'); } catch (_) { /* armazenamento indisponível */ }
        try {
            const response = await fetch('/api/user/me', { credentials: 'same-origin', cache: 'no-store' });
            if (response.ok) currentUser = await response.json();
        } catch (_) { /* o site público continua disponível sem autenticação */ }
        updateHeader();
        bindProfileMenu();
        bindAccessForms();
    }

    document.addEventListener('DOMContentLoaded', initialize);
})();
