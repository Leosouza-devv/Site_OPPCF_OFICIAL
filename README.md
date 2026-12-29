# OPPCF

Site do Observatório de Políticas Públicas do Centro-Sul Fluminense. A aplicação usa Node.js 22, Express, Pug e MySQL com `mysql2/promise`.

## Desenvolvimento local

Instale Node.js 22 e MySQL. Copie `.env.example` para `.env`, preencha os dados de um banco local e crie a estrutura inicial com `database/schema.sql`. Depois execute:

```sh
npm ci
npm run build
npm test
npm start
```

A aplicação atende `PORT` (3000 localmente) e `/health` retorna somente `{ "status": "ok" }`. O `npm start` não executa migrações SQL. Nunca versione `.env` ou credenciais.

## GoDaddy Node.js Hosting

Use o produto **Node.js Hosting gerenciado** e selecione Node.js 22.x, a branch `teste`, e a raiz do repositório como diretório da aplicação. `package.json` define `app.cjs` como entrada e `npm start` como comando de inicialização. A porta é lida de `process.env.PORT`.

Cadastre no painel de variáveis/segredos do ambiente as cinco variáveis fornecidas pela plataforma: `DB_HOST`, `DB_PORT`, `DB_NAME`, `DB_USER`, `DB_PASSWORD`. Não substitua `DB_HOST` por `localhost` sem que o painel indique esse endereço. Cadastre também `APP_SESSION_SECRET` manualmente como valor aleatório forte, estável e privado; mantenha o mesmo valor em reinicializações. Preview e Publish precisam de suas variáveis de ambiente configuradas. Não dependa de `.env` em produção.

O segredo de sessão assina o cookie HTTP-only. Se estiver ausente, o servidor registra diagnóstico e inicia, mas autenticação fica indisponível até a configuração ser corrigida. A configuração incompleta do banco também é reportada nos logs; a conexão real só é estabelecida quando uma rota precisa do banco.

## Banco e migrações

Faça backup/exportação SQL antes de alterar o banco real. Preview e Publish compartilham o mesmo banco na GoDaddy.

- Banco novo e vazio: importe somente `database/schema.sql`.
- Banco legado: depois do backup, execute na ordem `database/migrations/001_usuarios_legados.sql`, `database/migrations/002_conteudo_e_imagens.sql`, `database/migrations/003_configuracoes_site.sql`. As migrações preservam dados e são manuais; a aplicação nunca as executa no start. A migração 001 adiciona dados de perfil, vínculo explícito de administradores de linha e estado ativo. A 002 adiciona status de publicação e imagens dos eventos. A 003 cria as configurações institucionais editáveis.
- A migração 001 só adiciona índices únicos de nome/e-mail se não encontrar duplicidades. Ela associa permissões antigas às linhas pelo nível existente; revise contas e eventuais órfãos antes de promover administradores.

## Primeiro administrador geral

Não há senha padrão nem credenciais no repositório. Em terminal privado, execute `npm run hash:password`; a senha é digitada sem eco e o script imprime um hash scrypt. Copie o hash para `sql/provision-admin-example.sql`, substitua nome, e-mail, data de nascimento e cidade, revise os valores, faça backup e execute o SQL manualmente uma única vez. Entre com o nome e senha definidos e abra `/admin`.

Na aba **Administradores**, atribua contas existentes como comuns, administrador geral ou administrador de uma linha selecionada. O vínculo fica gravado em `usuarios.id_linha_admin`, não em IDs codificados no JavaScript. O painel bloqueia contas inativas. Administradores de linha só editam sua própria linha e publicações; o geral administra eventos, usuários e todas as linhas.

## Conteúdo e imagens

Linhas, publicações e eventos têm status `rascunho`, `publicado` e `arquivado`. APIs públicas e homepage mostram somente conteúdo publicado; os registros antigos recebem status publicado na migração para preservar a exibição. O painel geral inclui visão geral, linhas, publicações, eventos, administradores e configurações institucionais do rodapé.

Eventos aceitam até 20 imagens JPEG, PNG ou WebP de até 6 MB cada. O servidor verifica a assinatura, gera nome aleatório e grava metadados em `evento_imagens`. A GoDaddy informa que `public/assets` é o diretório a usar para arquivos que precisam persistir entre deploys; o padrão deste projeto é `public/assets/uploads/eventos`. `OPPCF_ASSETS_DIR` permite apontar para um diretório persistente montado. [Ajuda oficial da GoDaddy sobre arquivos persistentes no Node.js Hosting](https://www.godaddy.com/help/upload-my-ai-generated-app-to-nodejs-hosting-42987).

Fluxo de uso: promova contas na aba **Administradores**; crie uma linha e publique quando revisada; gerencie as publicações da linha e seus status; crie um evento, selecione-o e envie fotografias. O painel pede confirmação antes de exclusões.
## Preview, publicação e backup

Configure as variáveis em Preview e Publish, rode build/start conforme a interface da hospedagem e confira `/health`, páginas públicas, login e `/admin` no Preview. Como ambos os ambientes usam o mesmo banco, faça testes CRUD somente com dados autorizados e remova os registros de teste pelo painel antes de publicar. Confirme backup recente, schema/migração corretos, HTTPS, credenciais e segredo persistente antes de publicar. Este repositório não publica automaticamente.

Para exportar, use a ferramenta SQL/MySQL oferecida pela conta GoDaddy para gerar dump do banco antes de migrações ou testes que alterem dados. Armazene o arquivo fora do repositório, com acesso restrito.

## Verificação

`npm run build` valida arquivos essenciais e sintaxe CommonJS. `npm test` usa o runner nativo `node:test` para carregamento, `/health` e parser numérico SIDRA. Os testes locais não validam credenciais, conectividade nem integridade do banco MySQL real.
