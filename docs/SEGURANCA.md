# Segurança do Central Barber

## O que já está feito (no código e no banco)

- **Banco**: todas as tabelas com RLS; cada barbeiro só acessa a própria barbearia; funções de
  clientes e de admin conferem o dono/admin dentro do banco.
- **Anti-spam** (`sql/008_anti_spam.sql`, aplicado): pelo link, cada telefone pode ter no máximo
  3 horários futuros por barbearia; no máximo 12 agendamentos pelo link a cada 10 minutos por
  barbearia; telefone precisa ter DDD; lista de espera com limites parecidos. O barbeiro no
  painel não tem limite.
- **Proteções do navegador**: política de conteúdo (CSP) em todas as páginas, limitando de onde
  o site pode carregar scripts e para onde pode enviar dados. Com o Cloudflare (abaixo), entram
  também bloqueio de iframe (anti-clickjacking), HSTS e outros cabeçalhos (`_headers`).
- **Admin** fora do Google (`noindex` + `robots.txt`).
- **Cadastro** com senha mínima de 8 caracteres e aceite dos Termos e da Política de
  privacidade (data e versão guardadas na conta).
- **LGPD**: `termos.html` e `privacidade.html`. Revise com um advogado e complete com
  razão social/CNPJ e e-mail de contato quando tiver.
- **Backup semanal criptografado** (`.github/workflows/backup.yml`), ativado quando os segredos
  forem cadastrados (passo 4).

## O que só você pode fazer (em ordem)

### 1. Verificação em duas etapas (15 minutos, o mais importante)
Ative 2FA (app autenticador, não SMS) em: **GitHub**, **Supabase**, **Vercel**, **Registro.br**,
**InfinitePay** e no **e-mail** usado nessas contas. Guarde os códigos de recuperação.

### 2. Supabase → Authentication
- **Attack Protection → Prevent use of leaked passwords**: ligar.
- **Providers → Email → Minimum password length**: 8.
- **Confirm email**: deixar ligado.
- **URL Configuration → Site URL**: `https://centralbarber.com.br`; em Redirect URLs deixe só os
  domínios que você usa.

### 3. Mudar a hospedagem para o Cloudflare Pages (grátis, permite uso comercial)
1. Crie conta em cloudflare.com → **Workers & Pages → Create → Pages → Connect to Git** →
   escolha `bnf-ia/CentralBarber`, branch `main`.
2. **Build command**: `sh build.sh` · **Build output directory**: `dist`.
3. Depois do primeiro deploy, abra o endereço `*.pages.dev` e teste: página de uma barbearia,
   agendar, entrar no painel, admin.
4. **Custom domains → Set up a domain** → `centralbarber.com.br` (e `www`). O Cloudflare mostra
   os registros DNS; troque no Registro.br (ou mude os servidores DNS do domínio para o
   Cloudflare, que é o mais simples).
5. Quando o domínio estiver abrindo pelo Cloudflare, no GitHub: **Settings → Pages → Unpublish**
   (desligar o GitHub Pages) e apague o arquivo `CNAME` do repositório.
6. Só então: **Settings → General → Change visibility → Private**. (Se tornar privado antes,
   o site atual sai do ar, porque o GitHub Pages grátis só funciona com repositório público.)

### 4. Backup
1. Supabase → **Connect** → copie a URL do **Session pooler** e troque `[YOUR-PASSWORD]` pela
   senha do banco (se não lembrar: Database → Settings → Reset database password).
2. GitHub → **Settings → Secrets and variables → Actions → New repository secret**:
   - `SUPABASE_DB_URL` = a URL acima
   - `BACKUP_PASSPHRASE` = uma frase longa só sua (guarde num gerenciador de senhas)
3. GitHub → **Actions → Backup do banco → Run workflow** para testar. O arquivo fica 30 dias
   em Actions → execução → Artifacts.
4. Restaurar: `gpg -d backup-AAAA-MM-DD.sql.gz.gpg | gunzip > backup.sql`.

### 5. Depois (quando tiver movimento)
- Verificação “não sou robô” (Cloudflare Turnstile) no agendamento e no cadastro, se aparecer spam.
- Plano pago do Supabase para backups diários automáticos e restauração por ponto no tempo.
- Alertas de uso no Supabase (Reports) e no Cloudflare.
