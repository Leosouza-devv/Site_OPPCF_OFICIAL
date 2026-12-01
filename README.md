# Documentação site OPPCF
Site oficial do Observatório de Políticas Públicas do Centro-Sul Fluminense

## Ferramentas
- HTML + CSS + JS -> frontend
- NodeJS + Express -> backend
- MySQL -> banco de dados
- Dotenv -> Variáveis
- Pug -> Templates

## Como testar
Para instalar os pacotes de package.json:
> npm install

Para iniciar o express:
> node app.cjs

Com o express em funcionamento, abrir o localhost com o PORT indicado em `.env`, ou 3000.

## MySQL na GoDaddy

O backend usa `mysql2/promise` com pool de conexões. Configure as variáveis abaixo no `.env` local ou no painel de variáveis do ambiente Node.js. Use os dados exibidos no cPanel/GoDaddy; não publique o arquivo `.env`.

```env
PORT=3000
DB_HOST=localhost
DB_PORT=3306
DB_USER=usuario_mysql
DB_PASSWORD=senha_mysql
DB_NAME=nome_do_banco
DB_CONNECTION_LIMIT=5
APP_SESSION_SECRET=gere_uma_chave_aleatoria_longa
```

Quando a aplicação Node e o MySQL estão na mesma hospedagem cPanel, a GoDaddy orienta usar `localhost` como host. Para conexão remota, use o hostname do banco e permita o IP de saída do servidor Node em **cPanel → Databases → Remote MySQL**. Uma conexão remota a partir do computador de desenvolvimento exige liberar o IP público desse computador. O endereço e a disponibilidade de acesso remoto dependem do produto GoDaddy contratado.

Para criar o banco, importe somente `database/schema.sql` no banco MySQL criado no painel da GoDaddy. Esse arquivo cria a estrutura atual; ele não migra nem altera dados de tabelas antigas. A aplicação não cria nem altera tabelas automaticamente.

O cadastro grava nome, cidade, perfil opcional e hash scrypt da senha. Como o login identifica a conta pelo nome, nomes precisam ser únicos. A sessão é mantida por cookie HTTP-only e requer HTTPS em produção.

## Acesso administrativo

`usuarios.nivel_acesso` é `0` por padrão. O valor `1` identifica o Administrador Geral. Para as demais permissões, o nível corresponde ao `id_linha + 1`: nível `2` administra a linha de ID `1`, nível `3` a linha de ID `2` e assim por diante. Ao cadastrar novas linhas, o vínculo acompanha o ID criado. Atribua níveis administrativos manualmente a contas de confiança no MySQL; o cadastro público nunca recebe esse valor do cliente.

O painel fica em `/admin`. O Administrador Geral gerencia eventos, dados/indicadores, linhas e publicações. Administradores de linha só alteram sua linha e suas publicações. A autorização também é aplicada nas rotas da API. O esquema SQL cria ainda as tabelas `eventos` e `dados_indicadores` usadas pelo painel.

Em bancos existentes, adicione a coluna de permissão com `ALTER TABLE usuarios ADD COLUMN nivel_acesso INT NULL DEFAULT 0;`. Importe também `database/schema.sql` para criar as tabelas aditivas de eventos e indicadores; comandos `CREATE TABLE IF NOT EXISTS` preservam tabelas e linhas já existentes.
