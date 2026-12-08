# Plano: transformar o Central Barber em SaaS (dez/2026)

Hoje o barbeiro já se cadastra sozinho e usa tudo de graça. Para vender falta:
**cobrar**, **limitar quem não paga**, **convencer quem chega** e **acompanhar o dinheiro**.

## Fase 0: base do negócio (fora do código)

- **CNPJ e conta PJ.** Gateways de cobrança recorrente (e o Pix Automático) pedem CNPJ.
  Confirmar com contador se a atividade cabe no MEI ou se precisa de ME (Simples Nacional).
- **Termos de uso e política de privacidade (LGPD).** O barbeiro é o dono dos dados dos
  clientes dele; o Central Barber guarda e processa em nome dele. Precisa estar escrito,
  com aceite no cadastro.
- **Canal de suporte**: um WhatsApp só do Central Barber, e-mail no domínio.
- **Nota fiscal** da mensalidade (o gateway pode emitir automaticamente).

## Fase 1: produto vendável

> **Feito na v7.1** (itens 1, 3, 4 e 6, com pagamento confirmado à mão):
> tabelas `plataforma`, `assinaturas` e `pagamentos`; teste grátis automático;
> situações cortesia / teste / ativa / vencida / pausada; página pausada; tela
> "Meu plano"; aba Admin → Assinaturas. Sr. Ávila ficou como cortesia.
> Falta: cobrança automática por webhook (item 2) e o checklist de ativação (item 5).

1. **Planos e teste grátis**
   - Tabela `assinaturas` (barbearia, plano, situação, fim do teste, próximo vencimento, ids do gateway).
   - Todo cadastro novo ganha **teste grátis** automático (14 dias sugerido), sem pedir cartão.
2. **Cobrança automática**
   - Recomendação: **Asaas** (Pix Automático, cartão e boleto no mesmo lugar, nota fiscal, webhook).
     Alternativas: Mercado Pago Assinaturas, Stripe.
   - Precisa de um pedacinho de servidor: **Supabase Edge Functions** para criar a assinatura
     e receber o aviso de pagamento (webhook). A chave do gateway nunca fica no navegador.
3. **Bloqueio suave de quem não paga** (nunca apagar dados)
   - Vencido: faixa de aviso no painel com botão "Pagar agora".
   - 7 dias depois: painel só consulta; a página pública mostra "agendamento online pausado,
     chame no WhatsApp".
   - Pagou: volta na hora, pelo webhook.
4. **Tela "Meu plano" no painel**: situação, dias de teste, próxima cobrança, forma de
   pagamento, histórico, cancelar.
5. **Onboarding que ativa** (o teste só vira venda se o barbeiro usar):
   checklist no painel: serviços ✓ horários ✓ foto de capa ✓ localização ✓ link compartilhado ✓
   primeiro agendamento pelo app ✓.
6. **Admin → Dinheiro**: faturamento mensal recorrente (MRR), quantos em teste, quantos
   pagando, atrasados, cancelamentos, conversão do teste. Junto da aba Uso que já existe.

## Fase 2: página de vendas

> **Feito na v7.4**: `barbeiro.html` (preço, dias de teste e WhatsApp vêm do admin pela
> função `plataforma_publica`, sql/007). Links: "Tem uma barbearia?" na tela inicial e
> "Agenda online por Central Barber" no rodapé de cada barbearia. Falta: depoimento real.

- `centralbarber.com.br/barbeiro` (ou subdomínio): o que é, prints, preço, perguntas
  frequentes, depoimento de quem já usa, botão **"Testar grátis"**.
- A tela inicial continua sendo do cliente (buscar barbearia); o link para a página de
  vendas fica no rodapé "Sou barbeiro".
- Toda página de barbearia leva no rodapé "Agenda feita com Central Barber" → página de
  vendas. Cada cliente que agenda vê a marca: é a propaganda grátis.

## Fase 3: crescer

- **Indique e ganhe**: barbeiro que indica ganha 1 mês grátis por indicado que pagar.
- **Plano anual** com desconto (2 meses grátis): dinheiro adiantado e menos cancelamento.
- **Plano Pro** com o que é caro de manter: lembrete automático por WhatsApp, vários
  barbeiros na mesma barbearia, sinal/pagamento pelo Pix do cliente, clube de assinatura.

## Preço (referência de mercado)

| Concorrente | Preço indicativo |
|---|---|
| BarbeiroApp (sozinho) | a partir de ~R$ 29,90/mês |
| AppBarber | ~R$ 79,90/mês |
| Trinks (1–2 profissionais) | ~R$ 110/mês |

Sugestão:
- **Essencial R$ 39,90/mês** (tudo que existe hoje, 1 barbeiro) ou **R$ 399/ano**.
- **Pro R$ 69,90/mês** quando existirem WhatsApp automático e vários barbeiros.
- **Fundadores**: quem já usa ganha preço travado (ex.: R$ 29,90 para sempre) ou alguns
  meses grátis, em troca de depoimento.

## Custos a acompanhar

- Supabase grátis aguenta o começo; o plano pago (~US$ 25/mês) vira necessário com mais
  barbearias, fotos e para ter backup diário. Com 2 barbearias pagando já se paga.
- Taxa do gateway por cobrança (conferir a tabela atual de cada um).
- GitHub Pages continua grátis.

## Decisões em aberto

1. Já tem CNPJ? MEI ou ME?
2. Preço e período de teste.
3. Gateway (recomendado: Asaas).
4. O que fazer com quem já usa (fundadores).
