/* Assinatura do barbeiro: tela "Meu plano" e faixa de aviso no painel.
   A situação vem do banco (rpc minha_assinatura):
   cortesia | teste | ativa | vencida (aviso) | pausada (cliente não agenda pelo link). */

const PLANO_ROTULO={cortesia:'Cortesia',teste:'Teste grátis',ativa:'Ativo',vencida:'Vencido',pausada:'Pausado'};
const PLANO_INCLUI=['Agenda e agendamento online sem limite','Página da barbearia com fotos, mapa e avaliações',
  'Lembretes, lista de espera e cartão fidelidade','Clientes, vendas e relatórios do mês'];

function dm(ds){ return ds?String(ds).slice(8,10)+'/'+String(ds).slice(5,7):''; }
function diasTxt(n){ return n===1?'1 dia':n+' dias'; }

async function carregarPlano(){
  if(!S.session||S.opMode||!S.shop||S.shop.user_id!==S.session.user.id){ S.plano=null; return null; }
  try{ S.plano=await _db('POST','rpc/minha_assinatura',{},{},tok()); }catch(e){ S.plano=null; }
  atualizarAvisoPlano();
  return S.plano;
}

/* Faixa no topo do painel: fim do teste chegando, vencida ou pausada. */
function atualizarAvisoPlano(){
  const bar=$i('plano-bar'); if(!bar) return;
  const p=S.plano; let txt='', bt='';
  if(p&&p.situacao==='teste'&&p.dias!=null&&p.dias<=5){
    txt=p.dias<=0?'<b>Seu teste grátis termina hoje.</b> Assine para continuar recebendo agendamentos.'
      :'<b>Seu teste grátis termina em '+diasTxt(p.dias)+'.</b> Assine para continuar recebendo agendamentos.';
    bt='Assinar';
  }else if(p&&p.situacao==='vencida'){
    txt='<b>Sua mensalidade venceu em '+dm(p.vence_em)+'.</b> Pague até '+dm(p.pausa_em)+' para o agendamento online não pausar.';
    bt='Pagar';
  }else if(p&&p.situacao==='pausada'){
    txt='<b>Agendamento online pausado.</b> Seus clientes não conseguem marcar pelo link até o pagamento.';
    bt='Reativar';
  }
  bar.innerHTML=txt?'<div class="aviso-bar plano-'+p.situacao+'">'+ic('money',16)+'<span>'+txt+'</span><button type="button" onclick="switchTab(\'plano\')">'+bt+'</button></div>':'';
}

function linkSuporte(p,texto){
  return p&&p.whatsapp_suporte?'https://wa.me/'+fmtWA(p.whatsapp_suporte)+'?text='+encodeURIComponent(texto):null;
}

async function renderPlano(){
  const b=$i('admin-body'); if(!b) return;
  b.innerHTML='<div class="mini-load"><div class="spinner"></div></div>';
  const p=await carregarPlano();
  if(S.tab!=='plano') return;
  if(!p){ b.innerHTML='<div class="empty">Não foi possível carregar o plano agora. Tente de novo em instantes.</div>'; return; }
  const nome=S.shop?S.shop.name:'minha barbearia', preco=fPrice(p.valor);
  let msg='';
  if(p.situacao==='cortesia') msg='Sua barbearia tem acesso completo, <b>sem mensalidade</b>. Obrigado por ser parceira do Central Barber desde o começo!';
  else if(p.situacao==='teste') msg=(p.dias>0?'Faltam <b>'+diasTxt(p.dias)+'</b> do seu teste grátis':'Seu teste grátis termina <b>hoje</b>')+' (até '+dm(p.teste_ate)+'). Depois, <b>'+preco+' por mês</b>.';
  else if(p.situacao==='ativa') msg='Pago até <b>'+dm(p.pago_ate)+'</b>. Mensalidade: <b>'+preco+'</b>.';
  else if(p.situacao==='vencida') msg='Venceu em <b>'+dm(p.vence_em)+'</b>. Pague até <b>'+dm(p.pausa_em)+'</b> para o agendamento online não pausar. Mensalidade: <b>'+preco+'</b>.';
  else msg='Venceu em <b>'+dm(p.vence_em)+'</b>. Seus clientes não conseguem agendar pelo link até o pagamento. O painel e todos os seus dados continuam aqui.';
  const zap=linkSuporte(p,'Olá! Quero assinar o Central Barber para a '+nome+'.');
  const acoes=p.situacao==='cortesia'
    ?(linkSuporte(p,'Olá! Sou da '+nome+' e preciso de ajuda com o Central Barber.')?'<a class="btn btn-g btn-block" target="_blank" rel="noopener" href="'+linkSuporte(p,'Olá! Sou da '+nome+' e preciso de ajuda com o Central Barber.')+'">'+ic('message',16)+' Falar com o suporte</a>':'')
    :(p.link_pagamento?'<a class="btn btn-p btn-block" target="_blank" rel="noopener" href="'+sanitize(p.link_pagamento)+'">'+ic('money',16)+' '+(p.situacao==='ativa'?'Pagar o próximo mês':'Pagar '+preco)+'</a>':'')
     +(zap?'<a class="btn btn-g btn-block" target="_blank" rel="noopener" href="'+zap+'">'+ic('message',16)+' Falar com o suporte</a>':'')
     +(p.link_pagamento||zap?'<p class="fhint" style="text-align:center;">Depois de pagar, a liberação é feita em até 1 dia útil.</p>':'<p class="fhint">Para assinar, fale com quem te apresentou o Central Barber.</p>');
  const hist=(p.pagamentos||[]);
  b.innerHTML='<h2 class="btitle" style="margin-top:4px;">Meu plano</h2>'
    +'<div class="card plano-card">'
      +'<div class="plano-hd"><span><small>Plano</small><b>Essencial</b></span><span class="plano-pill plano-'+p.situacao+'">'+PLANO_ROTULO[p.situacao]+'</span></div>'
      +'<p class="plano-msg">'+msg+'</p>'
      +'<ul class="plano-inclui">'+PLANO_INCLUI.map(t=>'<li>'+ic('check',15)+' '+t+'</li>').join('')+'</ul>'
      +'<div class="plano-acoes">'+acoes+'</div>'
    +'</div>'
    +(hist.length?'<div class="dash-sec">Pagamentos</div><div class="card" style="padding:4px 16px;">'+hist.map(g=>'<div class="hist-item"><span>'+dm(g.pago_em)+'/'+String(g.pago_em).slice(2,4)+(g.forma?' · '+sanitize(g.forma):'')+'</span><b>'+fPrice(g.valor)+(g.meses>1?' · '+g.meses+' meses':'')+'</b></div>').join('')+'</div>':'');
}
