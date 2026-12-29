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

Faça um backup/exportação SQL antes de qualquer alteração no banco real. Preview e Publish compartilham o mesmo banco na GoDaddy; alterações e cadastros no Preview podem aparecer no site publicado.

- Banco novo e vazio: importe **somente** `database/schema.sql`.
- Banco legado com tabela `usuarios` e colunas antigas (`email`, `id_acesso`): faça backup e execute manualmente `database/migrations/001_usuarios_legados.sql` em MySQL 8. A migração adiciona `data_nascimento`, preserva os valores de e-mail, mantém as colunas legadas e seus dados, torna `email` e `id_acesso` opcionais para contas antigas e cria as tabelas aditivas se faltarem. Não importe `schema.sql` como substituto da migração de usuários.
- A migração só cria restrições únicas de nome e e-mail quando não encontra duplicidades; resolva duplicidades manualmente após inspeção se alguma restrição for ignorada. Também verifica publicações órfãs e cria a FK quando os dados permitem. Se houver órfãos, revise-os e use o comando comentado no final do SQL depois de corrigi-los.

A migração preserva usuários antigos, mas não converte automaticamente contas legadas para login pelo novo campo `nome`. Verifique nomes e hashes de senha manualmente antes de habilitar essas contas; não invente senha nem sobrescreva dados para fazê-las entrar.

## Primeiro administrador

1. Cadastre uma conta pelo formulário público e confirme que consegue entrar.
2. Faça backup do banco e, no cliente SQL, confira a linha pelo nome escolhido.
3. Promova manualmente apenas essa conta: `UPDATE usuarios SET nivel_acesso = 1 WHERE nome = 'NOME_ESCOLHIDO';` Confira o nome e o número de linhas afetadas antes de executar.

Nível `0` é usuário comum; `1` é Administrador Geral; `id_linha + 1` administra somente a linha correspondente e suas publicações. O painel fica em `/admin`. Eventos e indicadores próprios são geridos somente pelo Administrador Geral.

## Preview, publicação e backup

Configure as variáveis em Preview e Publish, rode build/start conforme a interface da hospedagem e confira `/health`, páginas públicas, login e `/admin` no Preview. Como ambos os ambientes usam o mesmo banco, faça testes CRUD somente com dados autorizados e remova os registros de teste pelo painel antes de publicar. Confirme backup recente, schema/migração corretos, HTTPS, credenciais e segredo persistente antes de publicar. Este repositório não publica automaticamente.

Para exportar, use a ferramenta SQL/MySQL oferecida pela conta GoDaddy para gerar dump do banco antes de migrações ou testes que alterem dados. Armazene o arquivo fora do repositório, com acesso restrito.

## Verificação

`npm run build` valida arquivos essenciais e sintaxe CommonJS. `npm test` usa o runner nativo `node:test` para carregamento, `/health` e parser numérico SIDRA. Os testes locais não validam credenciais, conectividade nem integridade do banco MySQL real.
