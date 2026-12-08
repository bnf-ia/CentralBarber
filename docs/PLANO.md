# Plano de atualização do Central Barber

Dezembro de 2026, depois da v6.0 (perto de mim, salvar, compartilhar e correção de segurança).

## Onde estamos

| Barbearia | Agendamentos | Últimos 30 dias | Último agendamento |
|---|---|---|---|
| Sr. Ávila | 306 | 69 | hoje |
| Teste 01 | 10 | 0 | jun/2026 |
| Teste 02 | 0 | 0 | — |

- Só **uma barbearia usa de verdade**. As outras duas são de teste.
- **Não dá para saber quem marcou cada horário.** O agendamento feito pelo cliente no app e o feito pelo barbeiro no painel são gravados iguais. Pista indireta: 36 agendamentos da Sr. Ávila têm telefone com menos de 8 dígitos, típico de lançamento manual.
- O barbeiro usa o painel: marca presença em 96 agendamentos e cadastrou 14 produtos.
- **Layout:** a barra de baixo do painel tem 8 abas e não cabe no celular (a aba "Relatórios" fica cortada). O agendamento do cliente tem 5 passos.

Legenda de esforço: **P** = até 1 dia · **M** = 2 a 4 dias · **G** = 1 semana ou mais.

---

## Fase 1 · Saber quem está usando (prioridade agora)

Objetivo: você, como dono do sistema, enxergar se o app está sendo usado e **como**.

| # | Item | Esforço |
|---|---|---|
| 1.1 | **Registrar a origem de cada agendamento**: `cliente pelo app` ou `barbeiro pelo painel`. Gravado pelo banco, sem depender do app. Vale daqui para frente; os antigos ficam como "origem desconhecida". | P |
| 1.2 | **Registrar a atividade do barbeiro**: último acesso ao painel e dias ativos por semana. | P |
| 1.3 | **Contar as visitas à página de cada barbearia** (só a contagem, sem dado pessoal), para medir visitas → agendamentos. | P |
| 1.4 | **Painel de uso no `admin.html`**, com uma linha por barbearia:<br>• agendamentos no período, separados em **app × painel** (% de cada)<br>• visitas à página e taxa de conversão<br>• último acesso do barbeiro e último agendamento<br>• **selo de situação**: ✅ *Clientes agendando* · 🟡 *Usa só como agenda* (quase tudo pelo painel) · 🔴 *Parada* (sem uso há 7 dias ou mais) · ⚪ *Nunca usou* | M |
| 1.5 | Gráfico por semana: agendamentos app × painel, para ver se o barbeiro está passando o link aos clientes. | P |
| 1.6 | Trocar o e-mail fixo do `admin.html` pela tabela `admins`, que já existe, e esconder as barbearias de teste das métricas. | P |

**Resultado:** em 30 segundos você sabe para quem vale ligar e para quem o app virou só agenda.

---

## Fase 2 · Layout novo

Manter a identidade verde e dourada, mas deixar tudo mais rápido de usar no celular.

| # | Item | Esforço |
|---|---|---|
| 2.1 | **Barra do painel com 5 itens**: Início · Agenda · Clientes · Vendas · Mais. O "Mais" agrupa Serviços, Horários, Relatórios e Config. Resolve a aba cortada. | M |
| 2.2 | **Agenda como tela principal do barbeiro**, com um botão grande "+ Encaixe" e o dia de hoje em destaque. | M |
| 2.3 | **Agendamento do cliente em 3 passos**: serviço → dia e horário na mesma tela → confirmar. O celular lembra o nome e o telefone do cliente para a próxima vez. | M |
| 2.4 | **Página da barbearia como vitrine**: foto de capa, galeria de cortes, horário de funcionamento, mapa e botão fixo "Agendar". | M |
| 2.5 | **Tela inicial nova**: "Perto de mim" e "Suas barbearias" em destaque, busca por nome abaixo. | P |
| 2.6 | Revisão geral: contraste, tamanho de toque, textos com erro (ex.: "Antecídncia"), e estados de carregando e vazio padronizados. | P |

---

## Fase 3 · Funcionalidades que trazem e seguram cliente

| # | Item | Por quê | Esforço |
|---|---|---|---|
| 3.1 | **Lembrete automático no WhatsApp** (véspera e 2h antes), com botão "Confirmo / Preciso remarcar" | Reduz faltas. Hoje o lembrete é manual. Precisa de uma API de WhatsApp paga. | G |
| 3.2 | **Remarcar** pelo cliente, sem cancelar e agendar de novo | Menos cancelamento perdido | M |
| 3.3 | **Cartão fidelidade** (ex.: 10º corte grátis), contado sozinho pelos atendimentos | Traz o cliente de volta | M |
| 3.4 | **Avaliações** depois do atendimento (estrelas + comentário) na página da barbearia | Prova social e ajuda no "perto de mim" | M |
| 3.5 | **Lista de espera**: avisa o cliente quando um horário vaga | Aproveita os cancelamentos | M |
| 3.6 | **Vários barbeiros na mesma barbearia**: cada um com agenda e horários; o cliente escolhe o profissional | Abre o app para barbearias maiores | G |
| 3.7 | **Sinal por Pix** opcional para garantir o horário | Corta faltas em horários disputados | G |
| 3.8 | **Notificação no celular** (PWA) para o barbeiro quando entra agendamento | Ele fica sabendo na hora | M |

---

## Fase 4 · Plataforma e negócio

| # | Item | Esforço |
|---|---|---|
| 4.1 | **Cadastro guiado** do barbeiro: checklist (serviços, horário, localização, foto, compartilhar link) com barra de progresso | M |
| 4.2 | **Planos** (grátis × pago), com limites e cobrança | G |
| 4.3 | **Testes automáticos** dos fluxos principais rodando a cada mudança no GitHub | M |
| 4.4 | **Página própria por barbearia** indexável no Google (ex.: `centralbarber.com.br/sr-avila`) | M |
| 4.5 | Avaliar se vale migrar o código para um framework com build (ex.: Vite) quando passar de ~5 barbearias ativas | M |

---

## Ordem sugerida

1. **Fase 1 inteira**: começa já. Sem medir uso, o resto é chute.
2. **2.1, 2.3 e 2.6**: o que mais incomoda no dia a dia.
3. **3.2, 3.3 e 3.8**: valor rápido, sem custo de terceiros.
4. Conversar com o barbeiro da Sr. Ávila usando os números da Fase 1 antes de investir no que é **G** (WhatsApp automático, vários barbeiros, Pix).
