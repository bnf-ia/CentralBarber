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

## Publicar uma nova versão

1. Rode no Supabase os arquivos novos de `sql/`, em ordem (na v6.0: `001_localizacao.sql` e `002_seguranca.sql`).
2. Suba a versão em três lugares: `<meta name="app-version">` e os `?v=` dos
   arquivos no `index.html`, e `APP_VERSION` em `assets/js/core.js`.
   O `?v=` força o navegador a baixar CSS e JS novos; o `APP_VERSION` faz
   o aviso "Nova versão disponível" aparecer para quem está com o painel aberto.
3. Faça o merge na `main`: o GitHub Pages publica sozinho.
