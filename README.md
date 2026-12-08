# Central Barber

Agendamento online para barbearias: [centralbarber.com.br](https://centralbarber.com.br).
Site estático no GitHub Pages, com banco e login no Supabase.

## Estrutura

```
index.html                         página do app (cliente e barbeiro)
admin.html                         painel geral do dono da plataforma
assets/css/app.css                 todo o visual
assets/js/core.js                  configuração, estado, utilitários e acesso ao banco
assets/js/inicio.js                tela inicial, login/cadastro e configuração inicial
assets/js/painel.js                painel do barbeiro: dashboard, agenda, clientes, serviços
assets/js/produtos.js              produtos, estoque e vendas
assets/js/disponibilidade-relatorios.js  horários, bloqueios, relatórios e configurações
assets/js/agendamento.js           agendamento do cliente e "Meus agendamentos"
assets/js/descobrir.js             perto de mim, barbearias salvas e compartilhar
assets/js/novidades.js             janela de novidades e avisos que levam o barbeiro até a tela certa
assets/js/metricas.js              registra visitas na página e acessos ao painel (para o admin)
assets/js/extras-painel.js         menu "Mais", avaliações, lista de espera, fidelidade, vitrine e aviso ao vivo
assets/js/icones.js                ícones SVG
assets/js/main.js                  checagem de versão e inicialização (carrega por último)
sql/                               mudanças do banco, em ordem
```

Os scripts são carregados em ordem no fim do `index.html` e compartilham as
mesmas variáveis globais (`S`, `db`, `sanitize`…). Não precisa de build.

## Funcionalidades da v6.0

- **Barbearias perto de mim**: o cliente toca no botão da tela inicial e vê as
  barbearias num raio de 50 km, ordenadas por distância, com botão de rota.
  O barbeiro marca a localização em **Configurações → Localização no mapa**
  ("Estou na barbearia agora" ou "Achar pelo endereço").
- **Salvar barbearia**: botão **Salvar** no topo da página de agendamento.
  As salvas aparecem na tela inicial. Ficam guardadas no aparelho do cliente,
  sem precisar de conta.
- **Compartilhar**: em **Configurações → Compartilhar barbearia** o barbeiro
  envia o link (menu do celular, WhatsApp ou copiar) e gera um **QR Code**
  pronto para imprimir. O cliente também pode compartilhar pela página de
  agendamento.

## Funcionalidades da v7.0

- **Painel novo**: abre direto na Agenda; menu de baixo com Agenda, Resumo,
  Clientes, Vendas e **Mais**; botão flutuante **+ Encaixe**.
- **Vitrine**: foto de capa, galeria de cortes, texto "Sobre", horário de
  funcionamento, mapa e avaliações na página da barbearia.
- **Agendamento em 3 passos** (Serviço → Data e hora → Confirmar), com faixa de
  dias, horários por turno e nome/telefone lembrados no aparelho.
- **Remarcar** pelo próprio cliente em "Meus agendamentos".
- **Cartão fidelidade**: o barbeiro define a meta e o prêmio; o cliente vê os carimbos.
- **Avaliações**: o barbeiro pede pelo WhatsApp, o cliente dá nota e o barbeiro pode ocultar.
- **Lista de espera**: dia lotado vira lista; quando alguém cancela, o barbeiro avisa com um toque.
- **Aviso ao vivo**: som e notificação quando um cliente agenda pelo app (com o painel aberto).
- **Admin → Uso**: mostra por barbearia quanto vem de clientes pelo app e quanto
  o barbeiro lança no painel, visitas, último acesso e situação.

## Funcionalidades da v7.1

- **Visual novo** (carvão + latão), que segue o tema claro ou escuro do aparelho.
- **Página do cliente** com capa grande, "Repetir último corte" e barra fixa de agendar.
- **Assinaturas** (`sql/006_assinaturas.sql`, `assets/js/assinatura.js`):
  - Todo cadastro novo ganha teste grátis (14 dias, configurável).
  - Situações: cortesia, teste, ativa, vencida (ainda funciona, com aviso) e pausada.
  - Pausada: o barbeiro continua usando o painel, mas os clientes não agendam pela
    página (ela mostra o WhatsApp). Nenhum dado é apagado.
  - **Mais → Meu plano** no painel: situação, botão de pagar e histórico.
  - **Admin → Assinaturas**: resumo (pagando, em teste, por mês), registrar pagamento,
    marcar cortesia, valor combinado e a configuração de preço, link de pagamento e
    WhatsApp do suporte.
  - O Sr. Ávila é cortesia (grátis para sempre). As barbearias de teste também.
  - Por enquanto o pagamento é confirmado à mão no admin.

## Página de vendas (v7.4)

- `barbeiro.html`: página para barbeiros, com prints do app, recursos, preço e perguntas.
- Preço, dias de teste e WhatsApp do suporte vêm de Admin → Assinaturas
  (função pública `plataforma_publica`, `sql/007_plataforma_publica.sql`).
- `index.html?cadastro=1` abre o cadastro direto; `?entrar=1` abre o login.

## Publicar uma nova versão

1. Rode no Supabase os arquivos novos de `sql/`, em ordem (na v7.0: `003` a `005`, já aplicados).
2. Suba a versão em três lugares: `<meta name="app-version">` e os `?v=` dos
   arquivos no `index.html`, e `APP_VERSION` em `assets/js/core.js`.
   O `?v=` força o navegador a baixar CSS e JS novos; o `APP_VERSION` faz
   o aviso "Nova versão disponível" aparecer para quem está com o painel aberto.
3. Faça o merge na `main`: o GitHub Pages publica sozinho.
