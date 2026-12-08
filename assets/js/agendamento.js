/* Página pública da barbearia (vitrine) e agendamento do cliente em 3 passos.
   Também: Meus agendamentos (cancelar, remarcar), cartão fidelidade,
   avaliações e lista de espera. */

const SVG_IG='<svg width="17" height="17" viewBox="0 0 32 32" fill="currentColor" style="flex-shrink:0;vertical-align:middle"><path d="M16 2.882c4.271 0 4.778.016 6.462.093 1.56.071 2.406.332 2.969.55a4.955 4.955 0 0 1 1.837 1.196 4.955 4.955 0 0 1 1.196 1.837c.219.563.48 1.41.55 2.969.078 1.684.094 2.19.094 6.462s-.016 4.778-.094 6.462c-.07 1.56-.331 2.406-.55 2.969a4.955 4.955 0 0 1-1.196 1.837 4.955 4.955 0 0 1-1.837 1.196c-.563.219-1.41.48-2.969.55-1.683.078-2.19.094-6.462.094s-4.778-.016-6.462-.094c-1.56-.07-2.406-.331-2.969-.55a4.955 4.955 0 0 1-1.837-1.196 4.955 4.955 0 0 1-1.196-1.837c-.219-.563-.48-1.41-.55-2.969C2.898 20.778 2.882 20.271 2.882 16s.016-4.778.093-6.462c.071-1.56.332-2.406.55-2.969A4.955 4.955 0 0 1 4.72 4.732a4.955 4.955 0 0 1 1.838-1.197c.562-.218 1.409-.479 2.968-.55C11.222 2.898 11.729 2.882 16 2.882M16 0c-4.344 0-4.888.018-6.592.096-1.7.078-2.86.347-3.878.74a7.835 7.835 0 0 0-2.833 1.845A7.835 7.835 0 0 0 .852 5.514C.458 6.532.19 7.693.112 9.393.033 11.097 0 11.64 0 16s.018 4.903.096 6.607c.078 1.7.347 2.86.74 3.878a7.835 7.835 0 0 0 1.845 2.833 7.835 7.835 0 0 0 2.833 1.845c1.018.393 2.178.662 3.878.74C11.097 31.982 11.64 32 16 32s4.903-.018 6.607-.096c1.7-.078 2.86-.347 3.878-.74a7.835 7.835 0 0 0 2.833-1.845 7.835 7.835 0 0 0 1.845-2.833c.393-1.018.662-2.178.74-3.878C31.982 20.903 32 20.36 32 16s-.018-4.903-.096-6.607c-.078-1.7-.347-2.86-.74-3.878a7.835 7.835 0 0 0-1.845-2.833A7.835 7.835 0 0 0 26.486.852C25.468.458 24.307.19 22.607.112 20.903.033 20.36 0 16 0zm0 7.784a8.216 8.216 0 1 0 0 16.432 8.216 8.216 0 0 0 0-16.432zm0 13.549a5.333 5.333 0 1 1 0-10.666 5.333 5.333 0 0 1 0 10.666zm10.155-13.878a1.92 1.92 0 1 1-3.84 0 1.92 1.92 0 0 1 3.84 0z"/></svg>';
const SVG_WA='<svg width="17" height="17" viewBox="0 0 32 32" fill="currentColor" style="flex-shrink:0;vertical-align:middle"><path d="M16 0C7.163 0 0 7.163 0 16c0 2.822.736 5.478 2.027 7.788L0 32l8.418-2.004A15.938 15.938 0 0 0 16 32c8.837 0 16-7.163 16-16S24.837 0 16 0zm0 29.333a13.27 13.27 0 0 1-6.756-1.843l-.484-.287-5.002 1.191 1.234-4.867-.316-.5A13.267 13.267 0 0 1 2.667 16C2.667 8.636 8.636 2.667 16 2.667S29.333 8.636 29.333 16 23.364 29.333 16 29.333zm7.27-9.778c-.398-.199-2.354-1.161-2.72-1.294-.365-.133-.631-.199-.897.2-.265.398-1.029 1.294-1.261 1.56-.232.265-.465.298-.863.1-.398-.2-1.682-.62-3.204-1.977-1.184-1.057-1.983-2.362-2.215-2.76-.232-.398-.025-.613.174-.811.179-.178.398-.465.597-.697.2-.232.266-.398.399-.664.133-.265.066-.497-.033-.696-.1-.199-.897-2.162-1.229-2.96-.324-.777-.652-.672-.897-.684l-.764-.013c-.266 0-.697.1-1.062.497-.365.398-1.395 1.362-1.395 3.32s1.428 3.85 1.627 4.116c.2.265 2.81 4.29 6.808 6.018.952.411 1.695.657 2.273.841.955.304 1.824.261 2.511.158.766-.114 2.354-.962 2.686-1.891.333-.93.333-1.727.233-1.892-.1-.164-.365-.265-.763-.464z"/></svg>';
const CLIENTE_KEY='cb_cliente';
const DIAS_ABREV=['Dom','Seg','Ter','Qua','Qui','Sex','Sáb'];
const DIAS_NOME=['Domingo','Segunda','Terça','Quarta','Quinta','Sexta','Sábado'];
const PASSOS=['Serviço','Data e hora','Confirmar'];

/* ── Cliente lembrado no aparelho (nome e telefone) ── */
function clienteSalvo(){ try{ return JSON.parse(localStorage.getItem(CLIENTE_KEY)||'{}')||{}; }catch(e){ return {}; } }
function lembrarCliente(name,phone){ try{ localStorage.setItem(CLIENTE_KEY,JSON.stringify({name,phone})); }catch(e){} }

function isoDia(d){ return d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate()); }
function somarDias(n){ const d=new Date(); d.setDate(d.getDate()+n); return isoDia(d); }
function estrelas(n,sz){ let o=''; for(let i=1;i<=5;i++) o+='<span class="st'+(i<=Math.round(n)?' on':'')+'"'+(sz?' style="font-size:'+sz+'px"':'')+'>★</span>'; return o; }
function fmtNota(n){ return Number(n).toFixed(1).replace('.',','); }

/* ── CARREGAR ── */
async function loadBooking(slug){
  if(!slug){ document.getElementById('app').innerHTML='<div class="loadscreen"><p style="color:var(--red);">Link inválido.</p></div>'; return; }
  try{
    const shops=await dbGet('shops',{'select':'*','slug':'eq.'+slug});
    const shop=(shops&&shops[0])||null;
    if(!shop){ document.getElementById('app').innerHTML='<div class="loadscreen"><p style="color:var(--red);">Barbearia não encontrada.</p><button class="btn btn-g" style="margin-top:14px;" onclick="showLanding()" type="button">← Voltar</button></div>'; return; }
    const [svcs,scheds,avals,online]=await Promise.all([
      dbGet('services',{'shop_id':'eq.'+shop.id,'active':'eq.true','order':'sort_order','select':'*'}),
      dbGet('schedules',{'shop_id':'eq.'+shop.id,'order':'day_of_week','select':'*'}),
      dbGet('avaliacoes',{'shop_id':'eq.'+shop.id,'oculta':'eq.false','order':'criado_em.desc','limit':50,'select':'nota,comentario,nome,criado_em'}).catch(()=>[]),
      _db('POST','rpc/agendamento_online_ativo',{},{p_shop:shop.id}).catch(()=>true),
    ]);
    S.bOnline=online!==false;
    S.bShop=shop; S.bSvcs=svcs||[]; S.bScheds=scheds||[]; S.bAvals=avals||[];
    S.sel=emptysel(); S.lastApptId=null; S.remarcar=null;
    favSincronizar(shop);
    registrarVisita(shop.id);
    document.title=shop.name+' — Agendamento online';
    if(!S.bSvcs.length){ document.getElementById('app').innerHTML='<div class="loadscreen"><p style="color:var(--muted);">Barbearia sem serviços cadastrados.</p></div>'; return; }
    bRender(1);
    const avaliar=new URLSearchParams(location.search).get('avaliar');
    if(avaliar) bAvaliar(avaliar);
  }catch(e){
    document.getElementById('app').innerHTML='<div class="loadscreen"><p style="color:var(--red);">Erro ao carregar: '+sanitize(e.message)+'</p><button class="btn btn-g" style="margin-top:14px;" onclick="location.reload()" type="button">Tentar novamente</button></div>';
  }
}

/* ── VITRINE ── */
function resumoAvaliacoes(){
  const l=S.bAvals||[]; if(!l.length) return null;
  return {media:l.reduce((s,a)=>s+a.nota,0)/l.length,total:l.length};
}
function statusHoje(){
  const h=horarioDoDia(new Date().getDay());
  if(!h.aberto) return '<span class="vt-fech">Fechado hoje</span>';
  const agora=new Date().getHours()*60+new Date().getMinutes(), fmt=t=>String(t).slice(0,5).replace(/:00$/,'h');
  if(agora<toMin(h.abre)) return '<span class="vt-fech">Abre às '+fmt(h.abre)+'</span>';
  if(agora>=toMin(h.fecha)) return '<span class="vt-fech">Fechado agora</span>';
  return '<span class="vt-aberto">Aberto até '+fmt(h.fecha)+'</span>';
}
/* Último serviço agendado em cada barbearia, guardado no aparelho ("Repetir"). */
const ULTIMO_KEY='cb_ultimo';
function ultimoServico(slug){ try{ return (JSON.parse(localStorage.getItem(ULTIMO_KEY)||'{}')||{})[slug]||null; }catch(e){ return null; } }
function lembrarUltimo(slug,svcId,data){ try{ const m=JSON.parse(localStorage.getItem(ULTIMO_KEY)||'{}')||{}; m[slug]={svc:svcId,data}; localStorage.setItem(ULTIMO_KEY,JSON.stringify(m)); }catch(e){} }
function bRepetir(){
  const u=ultimoServico(S.bShop.slug), sv=u&&S.bSvcs.find(s=>s.id===u.svc); if(!sv) return;
  S.remarcar=null; S.sel=emptysel(); S.sel.svcId=sv.id; S.sel.svc=sv; bGoTo(2);
}
function bHeroHTML(){
  const sh=S.bShop, r=resumoAvaliacoes(), fav=favTem(sh.slug);
  const igh=sh.instagram?sh.instagram.replace(/^@+/,'').trim():'';
  const gal=(Array.isArray(sh.galeria)?sh.galeria:[]).filter(Boolean);
  const u=ultimoServico(sh.slug), usv=u&&S.bSvcs.find(s=>s.id===u.svc);
  const sub=[sh.barber_name?'com '+sanitize(sh.barber_name):'',sh.address?sanitize(sh.address):''].filter(Boolean).join(' · ');
  return '<header class="vt-hero'+(sh.capa_url?' tem-capa':'')+'">'
    +(sh.capa_url?'<div class="vt-capa"><img src="'+encodeURI(sh.capa_url)+'" alt=""></div>':'')
    +'<div class="vt-topo">'
      +'<button class="vt-ib" type="button" aria-label="Voltar ao início" onclick="showLanding()">'+ic('back',20)+'</button><span style="flex:1"></span>'
      +'<button id="fav-btn" class="vt-ib'+(fav?' on':'')+'" type="button" aria-label="'+(fav?'Barbearia salva':'Salvar barbearia')+'" aria-pressed="'+fav+'" onclick="favAlternar()">'+ic('heart',20)+'</button>'
      +'<button class="vt-ib" type="button" aria-label="Compartilhar" onclick="compartilhar(S.bShop)">'+ic('share',20)+'</button>'
    +'</div>'
    +'<div class="vt-cab">'
      +(sh.capa_url?'':'<img class="vt-logo" src="'+LOGO_B64+'" alt="">')
      +'<h1 class="bshop-name">'+sanitize(sh.name)+'</h1>'
      +(sub?'<p class="bshop-barber">'+sub+'</p>':'')
      +'<div class="vt-meta">'
        +(r?'<button class="vt-nota-mini" type="button" onclick="bIrPara(\'vt-aval\')">'+ic('star',15)+'<b>'+fmtNota(r.media)+'</b><span>'+r.total+' avaliaç'+(r.total>1?'ões':'ão')+'</span></button><span class="vt-sep">·</span>':'')
        +statusHoje()
      +'</div>'
      +'<div class="vt-cta"><button class="btn btn-p" type="button" onclick="bIrPara(\'bbar\')">Agendar horário</button>'
        +(sh.whatsapp?'<a class="vt-ib2" href="https://wa.me/'+fmtWA(sh.whatsapp)+'" target="_blank" rel="noopener" aria-label="WhatsApp">'+SVG_WA+'</a>':'')
        +(igh?'<a class="vt-ib2" href="https://www.instagram.com/'+encodeURIComponent(igh)+'" target="_blank" rel="noopener" aria-label="Instagram">'+SVG_IG+'</a>':'')
      +'</div>'
      +(usv?'<div class="vt-repetir"><div><small>Seu último corte aqui</small><b>'+sanitize(usv.name)+(u.data?' · '+u.data.slice(8,10)+'/'+u.data.slice(5,7):'')+'</b></div><button class="btn btn-g btn-sm" type="button" onclick="bRepetir()">Repetir</button></div>':'')
    +'</div>'
    +(gal.length?'<div class="vt-gal">'+gal.map((u,i)=>'<button type="button" class="vt-foto" onclick="bVerFoto('+i+')"><img src="'+encodeURI(u)+'" alt="Foto '+(i+1)+'" loading="lazy"></button>').join('')+'</div>':'')
    +'</header>';
}
function bVerFoto(i){
  const g=S.bShop.galeria||[]; if(!g[i]) return;
  showModal('<img src="'+encodeURI(g[i])+'" alt="Foto" style="width:100%;border-radius:12px;display:block;">'
    +'<div class="modal-footer">'+(g.length>1?'<button class="btn btn-g" type="button" onclick="bVerFoto('+((i+g.length-1)%g.length)+')">‹</button><button class="btn btn-g" type="button" onclick="bVerFoto('+((i+1)%g.length)+')">›</button>':'')
    +'<button class="btn btn-p" type="button" onclick="closeModal()">Fechar</button></div>');
}
function horarioDoDia(dow){
  const sh=S.bShop, sc=S.bScheds.find(s=>s.day_of_week===dow);
  const fechados=(sh.closed_days||'').split(',').filter(Boolean).map(Number);
  const aberto=sc?sc.is_open:!fechados.includes(dow);
  return {aberto,abre:(sc&&sc.open_time)||sh.open_time||'09:00',fecha:(sc&&sc.close_time)||sh.close_time||'19:00',
          almocoIni:(sc&&sc.lunch_start)||sh.lunch_start,almocoFim:(sc&&sc.lunch_end)||sh.lunch_end};
}
function bInfoHTML(){
  const sh=S.bShop, hoje=new Date().getDay();
  let html='';
  if(sh.sobre) html+='<section class="vt-sec"><h3>'+ic('scissors',15)+' Sobre</h3><p class="vt-sobre">'+sanitize(sh.sobre).replace(/\n/g,'<br>')+'</p></section>';
  html+='<section class="vt-sec"><h3>'+ic('clock',15)+' Horário de funcionamento</h3><div class="vt-horas">'
    +[1,2,3,4,5,6,0].map(d=>{ const h=horarioDoDia(d);
      return '<div class="'+(d===hoje?'hoje':'')+'"><span>'+DIAS_NOME[d]+'</span><span class="mono">'+(h.aberto?h.abre+' – '+h.fecha:'Fechado')+'</span></div>'; }).join('')
    +'</div></section>';
  if(sh.latitude!=null&&sh.longitude!=null){
    const la=+sh.latitude, lo=+sh.longitude, d=0.004;
    const emb='https://www.openstreetmap.org/export/embed.html?bbox='+(lo-d)+'%2C'+(la-d)+'%2C'+(lo+d)+'%2C'+(la+d)+'&layer=mapnik&marker='+la+'%2C'+lo;
    html+='<section class="vt-sec"><h3>'+ic('pin',15)+' Como chegar</h3>'
      +'<iframe class="vt-mapa" src="'+emb+'" loading="lazy" title="Mapa da barbearia"></iframe>'
      +'<a class="btn btn-g btn-block" style="margin-top:10px;" href="https://www.google.com/maps/dir/?api=1&destination='+la+','+lo+'" target="_blank" rel="noopener">'+ic('nav',15)+' Traçar rota</a></section>';
  }
  const l=S.bAvals||[];
  if(l.length){
    const r=resumoAvaliacoes();
    html+='<section class="vt-sec" id="vt-aval"><h3>'+ic('star',15)+' Avaliações</h3>'
      +'<div class="vt-nota"><b>'+fmtNota(r.media)+'</b><div>'+estrelas(r.media,18)+'<small>'+r.total+' avaliaç'+(r.total>1?'ões':'ão')+'</small></div></div>'
      +l.filter(a=>a.comentario).slice(0,10).map(a=>'<div class="vt-com"><div>'+estrelas(a.nota,12)+' <b>'+sanitize(a.nome||'Cliente')+'</b> <small>'+fDate(a.criado_em.slice(0,10)).split(' ')[0]+'</small></div><p>'+sanitize(a.comentario)+'</p></div>').join('')
      +'</section>';
  }
  return html;
}
function bIrPara(id){ const el=$i(id); if(el) el.scrollIntoView({behavior:'smooth',block:'start'}); }

/* Barbearia com a agenda online pausada: a vitrine aparece, mas o cliente marca pelo WhatsApp. */
function bPausadoHTML(){
  const sh=S.bShop;
  return '<div class="bmain" id="bbar"><div class="empty" style="margin-top:14px;">'+ic('clock',18)+'<br><b>Agendamento online indisponível no momento.</b><br>Fale com a barbearia para marcar seu horário.'
    +(sh.whatsapp?'<br><a class="btn btn-wa" style="margin-top:14px;" target="_blank" rel="noopener" href="https://wa.me/'+fmtWA(sh.whatsapp)+'">'+SVG_WA+' Chamar no WhatsApp</a>':'')
    +'</div></div><main class="bmain"><div id="bc"></div></main>';
}

/* ── ESTRUTURA DA PÁGINA ── */
function bBar(cur){
  return '<div class="steps-bar"><span>Passo '+cur+' de '+PASSOS.length+' · <b>'+PASSOS[cur-1]+'</b></span><div class="steps-seg">'
    +PASSOS.map((n,i)=>'<i class="'+(i<cur?'on':'')+'"></i>').join('')+'</div></div>';
}
function bRender(step){
  clearOverlays();
  document.getElementById('app').innerHTML='<div class="bwrap">'+bHeroHTML()
    +(S.bOnline===false?bPausadoHTML():'<div id="bbar">'+bBar(step)+'</div><main class="bmain"><div id="bc"></div></main>')
    +'<div class="bmain vt-info">'+bInfoHTML()+'</div>'
    +'<div class="bfoot"><button onclick="bMyAppts()" type="button" class="bfoot-link">'+ic('calendar',14)+' Ver meus agendamentos</button><a class="bfoot-marca" href="barbeiro.html">Agenda online por <b>Central Barber</b></a></div>'
    +'<div id="b-fixo" class="b-fixo"><div><small>a partir de</small><b>'+fPrice(Math.min(...S.bSvcs.map(v=>+v.price||0)))+'</b></div><button class="btn btn-p" type="button" onclick="bIrPara(\'bbar\')">Agendar</button></div>'
    +'</div>';
  if(S.bOnline===false){ const f=$i('b-fixo'); if(f) f.remove(); return; }
  bStep(step);
  bObservarFixo();
}
/* Botão fixo "Agendar horário" aparece quando o agendamento sai da tela. */
function bObservarFixo(){
  const alvo=$i('bbar'), bt=$i('b-fixo'); if(!alvo||!bt||!('IntersectionObserver' in window)) return;
  const io=new IntersectionObserver(es=>{ const e=es[0]; bt.classList.toggle('show',!e.isIntersecting&&e.boundingClientRect.top<0); });
  io.observe(alvo);
}
function bGoTo(step){
  if(S.bOnline===false&&!S.remarcar){ const bb=$i('bbar'), c=$i('bc'); if(bb) bb.style.display=''; if(c) c.innerHTML=''; bIrPara('bbar'); return; }
  const bb=$i('bbar'); if(bb){ bb.style.display=''; bb.innerHTML=bBar(step); }
  bStep(step); bIrPara('bbar');
}
function bStep(step){ const c=$i('bc'); if(!c) return; if(step===1) b1(c); else if(step===2) b2(c); else b3(c); }
function bRestoreBooking(){ S.remarcar=null; S.sel=emptysel(); bGoTo(1); }

/* ── PASSO 1: SERVIÇO ── */
function b1(c){
  c.innerHTML='<h2 class="btitle">Escolha o serviço</h2><p class="bhint">Toque em um serviço para continuar.</p><div id="bsl"></div>';
  const list=$i('bsl');
  S.bSvcs.forEach(sv=>{
    const btn=document.createElement('button'); btn.className='svc-card'; btn.type='button';
    btn.innerHTML='<div><p class="scname">'+sanitize(sv.name)+'</p><p class="scmeta">'+sv.duration+' min</p></div><div class="scprice">'+fPrice(sv.price)+'</div>';
    btn.onclick=()=>{ S.sel.svcId=sv.id; S.sel.svc=sv; S.sel.time=null; bGoTo(2); };
    list.appendChild(btn);
  });
}

/* ── PASSO 2: DATA E HORA (também usado para remarcar) ── */
function b2(c){
  const rem=S.remarcar, sv=rem?{name:rem.service_name,duration:rem.duration||30}:S.sel.svc;
  if(!sv){ bGoTo(1); return; }
  const dias=[]; for(let i=0;i<21;i++){ const ds=somarDias(i); const dow=new Date(ds+'T00:00:00').getDay(); dias.push({ds,dow,aberto:horarioDoDia(dow).aberto}); }
  if(!S.sel.date){ const p=dias.find(d=>d.aberto); S.sel.date=p?p.ds:today(); }
  c.innerHTML=(rem
      ?'<button class="bback" onclick="bMyAppts()" type="button">← Voltar</button><h2 class="btitle">Remarcar horário</h2><p class="bhint">'+sanitize(sv.name)+' · hoje marcado para '+fDate(rem.date)+' às '+sanitize(rem.time)+'</p>'
      :'<button class="bback" onclick="bGoTo(1)" type="button">← Trocar serviço</button><h2 class="btitle">Escolha dia e horário</h2><p class="bhint">'+sanitize(sv.name)+' · '+sv.duration+' min · '+fPrice(sv.price)+'</p>')
    +'<div class="dstrip" id="dstrip">'+dias.map((d,i)=>{
      const lbl=i===0?'Hoje':i===1?'Amanhã':DIAS_ABREV[d.dow];
      return '<button type="button" class="dchip'+(d.ds===S.sel.date?' on':'')+(d.aberto?'':' off')+'" data-ds="'+d.ds+'" '+(d.aberto?'onclick="bEscolherDia(\''+d.ds+'\')"':'disabled')+'><small>'+lbl+'</small><b>'+d.ds.slice(8,10)+'</b><small>'+(d.aberto?d.ds.slice(5,7)+'/'+d.ds.slice(2,4):'fechado')+'</small></button>';
    }).join('')+'</div>'
    +'<div class="d-outra"><label>'+ic('calendar',14)+' Outra data</label><input type="date" id="b-date" min="'+today()+'" max="'+somarDias(60)+'" value="'+S.sel.date+'" onchange="if(this.value)bEscolherDia(this.value)"></div>'
    +'<div id="bsl"></div>';
  const on=c.querySelector('.dchip.on'); if(on) on.scrollIntoView({inline:'center',block:'nearest'});
  bCarregarHorarios();
}
function bEscolherDia(ds){
  S.sel.date=ds; S.sel.time=null;
  document.querySelectorAll('.dchip').forEach(b=>b.classList.toggle('on',b.dataset.ds===ds));
  const inp=$i('b-date'); if(inp) inp.value=ds;
  bCarregarHorarios();
}
/* Horários livres de um dia para uma duração. */
async function calcularHorarios(ds,dur){
  const sh=S.bShop, dow=new Date(ds+'T00:00:00').getDay(), h=horarioDoDia(dow);
  if(!h.aberto) return {fechado:true,slots:[]};
  const [appts,blocks]=await Promise.all([
    dbGet('public_busy_slots',{'shop_id':'eq.'+sh.id,'date':'eq.'+ds,'select':'time,duration'}),
    dbGet('blocked_slots',{'shop_id':'eq.'+sh.id,'date':'eq.'+ds,'select':'time'}),
  ]);
  if((blocks||[]).some(b=>b.time===null)) return {fechado:true,slots:[]};
  const openM=toMin(h.abre), closeM=toMin(h.fecha), lsM=h.almocoIni?toMin(h.almocoIni):-1, leM=h.almocoFim?toMin(h.almocoFim):-1;
  const interval=sh.slot_interval||30, isToday=ds===today();
  const nowM=new Date().getHours()*60+new Date().getMinutes()+15;
  const blockedSet=new Set((blocks||[]).map(b=>b.time).filter(Boolean));
  const slots=[];
  for(let t=openM;t+dur<=closeM;t+=interval){
    if(lsM>=0&&t<leM&&t+dur>lsM) continue;
    if(isToday&&t<=nowM) continue;
    if(blockedSet.has(fromMin(t))) continue;
    const busy=(appts||[]).some(a=>{ const as=toMin(a.time), ae=as+a.duration; return t<ae&&(t+dur)>as; });
    if(!busy) slots.push(fromMin(t));
  }
  return {fechado:false,slots};
}
async function bCarregarHorarios(){
  const wrap=$i('bsl'); if(!wrap) return;
  const ds=S.sel.date, dur=S.remarcar?(S.remarcar.duration||30):S.sel.svc.duration;
  wrap.innerHTML='<div class="mini-load"><div class="spinner"></div></div>';
  try{
    const r=await calcularHorarios(ds,dur);
    if(S.sel.date!==ds||!$i('bsl')) return;
    if(!r.slots.length){
      wrap.innerHTML='<div class="empty">'+(r.fechado?'Sem atendimento em '+fDate(ds)+'.':'Todos os horários de '+fDate(ds)+' estão ocupados.')
        +(r.fechado||S.remarcar?'':'<br><button class="btn btn-p btn-sm" style="margin-top:12px;" onclick="bListaEspera()" type="button">'+ic('bell',14)+' Entrar na lista de espera</button><div class="fhint">Avisamos pelo WhatsApp se um horário vagar.</div>')
        +'</div>';
      return;
    }
    const manha=r.slots.filter(t=>toMin(t)<720), tarde=r.slots.filter(t=>toMin(t)>=720&&toMin(t)<1080), noite=r.slots.filter(t=>toMin(t)>=1080);
    const grupo=(nome,l)=>l.length?'<p class="slot-grupo">'+nome+'</p><div class="slots-grid">'+l.map(t=>'<button class="slot-btn mono" type="button" onclick="bEscolherHora(\''+t+'\')">'+t+'</button>').join('')+'</div>':'';
    wrap.innerHTML=grupo('Manhã',manha)+grupo('Tarde',tarde)+grupo('Noite',noite);
  }catch(e){
    wrap.innerHTML='<div class="empty">'+ic('alert',15)+' Erro ao carregar horários: '+sanitize(e.message)+'<br><button class="btn btn-g btn-sm" style="margin-top:12px;" onclick="bCarregarHorarios()" type="button">Tentar de novo</button></div>';
  }
}
function bEscolherHora(t){
  S.sel.time=t;
  if(S.remarcar) return bConfirmarRemarcar();
  bGoTo(3);
}

/* ── PASSO 3: CONFIRMAR (com nome e telefone lembrados) ── */
function b3(c){
  const sv=S.sel.svc; if(!sv||!S.sel.date||!S.sel.time){ bGoTo(1); return; }
  const cli=clienteSalvo();
  if(!S.sel.name&&cli.name) S.sel.name=cli.name;
  if(!S.sel.phone&&cli.phone) S.sel.phone=cli.phone;
  c.innerHTML='<button class="bback" onclick="bGoTo(2)" type="button">← Trocar horário</button><h2 class="btitle">Confirme seu horário</h2>'
    +'<div class="sum-card sum-destaque">'
      +'<div class="sum-big"><span class="mono">'+S.sel.time+'</span><small>'+fDate(S.sel.date)+'</small></div>'
      +'<div class="sum-row"><span>Serviço</span><span>'+sanitize(sv.name)+'</span></div>'
      +'<div class="sum-row"><span>Duração</span><span class="mono">'+sv.duration+' min</span></div>'
      +'<div class="sum-row"><span>Valor</span><span class="mono">'+fPrice(sv.price)+'</span></div>'
    +'</div>'
    +(cli.name?'<p class="fhint" style="margin:12px 0 2px;">'+ic('check',13)+' Usando seus dados salvos neste aparelho.</p>':'')
    +'<div class="fld" style="margin-top:12px;"><label>Seu nome *</label><input id="b-name" type="text" placeholder="Nome e sobrenome" value="'+sanitize(S.sel.name)+'" autocomplete="name"></div>'
    +'<div class="fld"><label>Telefone / WhatsApp *</label><input id="b-phone" type="tel" placeholder="(37) 99999-9999" value="'+sanitize(S.sel.phone)+'" autocomplete="tel"></div>'
    +'<p id="b5err" class="ferr" style="margin:4px 0 10px;min-height:18px;"></p>'
    +'<button class="btn btn-p btn-block" id="b5btn" onclick="bConfirm()" type="button">Confirmar agendamento</button>'
    +'<p class="bpriv">Seu nome e telefone ficam com a barbearia só para o atendimento. <a href="privacidade.html" target="_blank" rel="noopener">Privacidade</a></p>';
}
async function bConfirm(){
  const btn=$i('b5btn'), err=$i('b5err');
  const name=($i('b-name').value||'').trim(), phone=($i('b-phone').value||'').trim();
  err.textContent='';
  if(name.length<2){ err.textContent='Digite seu nome.'; return; }
  if(phone.replace(/\D/g,'').length<10){ err.textContent='Telefone inválido (com DDD, mínimo 10 dígitos).'; return; }
  S.sel.name=name; S.sel.phone=phone;
  btn.disabled=true; btn.textContent='Confirmando…';
  try{
    const sh=S.bShop, sv=S.sel.svc;
    /* Toda a validação (serviço, data, bloqueio, sobreposição) acontece no banco. */
    const r=await _db('POST','rpc/criar_agendamento',{},{
      p_shop:sh.id, p_service:sv.id, p_date:S.sel.date, p_time:S.sel.time, p_name:name, p_phone:phone
    });
    const row=Array.isArray(r)?r[0]:r;
    if(!row||!row.id) throw new Error('Resposta inesperada do servidor.');
    S.lastApptId=row.id; S.maPhone=phone;
    lembrarCliente(name,phone);
    lembrarUltimo(sh.slug,sv.id,S.sel.date);
    bTicket(row.ticket_number);
  }catch(e){
    const m=String(e.message||'');
    err.textContent=/pausado/i.test(m)?'Agendamento online indisponível no momento. Fale com a barbearia pelo WhatsApp.'
      :/ocupado/i.test(m)?'Esse horário acabou de ser ocupado. Escolha outro.'
      :/bloqueado/i.test(m)?'Horário bloqueado. Escolha outro.'
      :/indisponivel|indisponível/i.test(m)?'Serviço indisponível. Recarregue a página.'
      :/periodo|período/i.test(m)?'Data fora do período permitido.'
      :/limite de agendamentos/i.test(m)?'Este telefone já tem 3 horários marcados aqui. Cancele um em "Meus agendamentos" para marcar outro.'
      :/telefone invalido/i.test(m)?'Confira o telefone: informe DDD e número.'
      :/nome invalido/i.test(m)?'Confira o seu nome.'
      :/pouco tempo/i.test(m)?'Muitos agendamentos agora. Tente de novo em alguns minutos.'
      :'Erro ao confirmar: '+m;
    btn.disabled=false; btn.textContent='Confirmar agendamento';
    if(/ocupado|bloqueado/i.test(m)) setTimeout(()=>bGoTo(2),1600);
  }
}
function bTicket(ticket,titulo){
  const sv=S.sel.svc||{name:S.remarcar&&S.remarcar.service_name,price:S.remarcar&&S.remarcar.price}, sh=S.bShop;
  const bb=$i('bbar'); if(bb) bb.style.display='none';
  const c=$i('bc'); if(!c) return;
  const waMsg=(titulo?'Olá! Remarquei meu horário.':'Olá! Acabei de agendar um horário.')+'\n\nNome: '+S.sel.name+'\nServiço: '+sv.name+'\nData: '+fDate(S.sel.date)+'\nHorário: '+S.sel.time+'\nSenha: '+ticket;
  const waLink=sh.whatsapp?'https://wa.me/'+fmtWA(sh.whatsapp)+'?text='+encodeURIComponent(waMsg):null;
  c.innerHTML='<div style="margin-top:14px;">'
    +'<div class="ticket">'
    +'<div class="ticket-m"><div class="tsuccess">'+ic('check',15)+' '+(titulo||'Confirmado')+'</div><h3>'+sanitize(sv.name)+'</h3>'
    +'<div class="sum-card" style="border:none;padding:0;">'
    +'<div class="sum-row"><span>Data</span><span>'+fDate(S.sel.date)+'</span></div>'
    +'<div class="sum-row"><span>Horário</span><span>'+S.sel.time+'</span></div>'
    +'<div class="sum-row"><span>Nome</span><span>'+sanitize(S.sel.name)+'</span></div>'
    +(sv.price!=null?'<div class="sum-row"><span>Valor</span><span>'+fPrice(sv.price)+'</span></div>':'')
    +'</div></div>'
    +'<div class="ticket-s"><div style="position:absolute;left:0;top:8px;bottom:8px;width:0;border-left:2px dashed rgba(0,0,0,.25);"></div><div class="tnl">SENHA</div><div class="tnum mono">'+sanitize(ticket)+'</div></div>'
    +'</div>'
    +'<div class="ticket-actions">'
    +(waLink?'<a href="'+waLink+'" target="_blank" rel="noopener" class="btn btn-wa btn-block">'+SVG_WA+' Avisar a barbearia no WhatsApp</a>':'')
    +(!favTem(sh.slug)?'<button class="btn btn-g btn-block" onclick="favAlternar();this.remove();" type="button">'+ic('heart',15)+' Salvar esta barbearia</button>':'')
    +'<button class="btn btn-g btn-block" onclick="bMyAppts(true)" type="button">'+ic('calendar',15)+' Ver ou alterar meus agendamentos</button>'
    +'<button class="btn btn-g btn-block" onclick="bRestoreBooking()" type="button">Fazer outro agendamento</button>'
    +'</div></div>';
  bIrPara('bc');
}

/* ── LISTA DE ESPERA ── */
function bListaEspera(){
  const cli=clienteSalvo(), sv=S.sel.svc;
  showModal('<h3>Lista de espera</h3><p class="modal-sub">'+fDate(S.sel.date)+(sv?' · '+sanitize(sv.name):'')+'<br>Se um horário vagar nesse dia, a barbearia te chama no WhatsApp.</p>'
    +'<div class="fld"><label>Seu nome</label><input id="le-nome" type="text" value="'+sanitize(cli.name||S.sel.name||'')+'" autocomplete="name"></div>'
    +'<div class="fld"><label>Telefone / WhatsApp</label><input id="le-tel" type="tel" value="'+sanitize(cli.phone||S.sel.phone||'')+'" autocomplete="tel"></div>'
    +'<p id="le-err" class="ferr" style="min-height:18px;"></p>'
    +'<div class="modal-footer"><button class="btn btn-g" type="button" onclick="closeModal()">Voltar</button><button class="btn btn-p" id="le-btn" type="button" onclick="bEntrarEspera()">Entrar na lista</button></div>');
}
async function bEntrarEspera(){
  const nome=($i('le-nome').value||'').trim(), tel=($i('le-tel').value||'').trim(), err=$i('le-err'), btn=$i('le-btn');
  err.textContent='';
  if(nome.length<2){ err.textContent='Digite seu nome.'; return; }
  if(tel.replace(/\D/g,'').length<10){ err.textContent='Telefone com DDD, mínimo 10 dígitos.'; return; }
  btn.disabled=true;
  try{
    await _db('POST','rpc/entrar_lista_espera',{},{p_shop:S.bShop.id,p_date:S.sel.date,p_service:S.sel.svc?S.sel.svc.id:null,p_nome:nome,p_phone:tel});
    lembrarCliente(nome,tel);
    closeModal(); toastOk('Você está na lista de espera de '+fDate(S.sel.date).split(' ')[0]+'.');
  }catch(e){ err.textContent=/cheia/i.test(e.message)?'A lista desse dia está cheia.':/telefone invalido/i.test(e.message)?'Confira o telefone: informe DDD e número.':/nome invalido/i.test(e.message)?'Confira o seu nome.':/pouco tempo/i.test(e.message)?'Muitos pedidos agora. Tente de novo em alguns minutos.':'Erro: '+e.message; btn.disabled=false; }
}

/* ── MEUS AGENDAMENTOS ── */
function bMyAppts(auto){
  S.remarcar=null;
  const bb=$i('bbar'); if(bb) bb.style.display='none';
  const c=$i('bc'); if(!c) return;
  const tel=S.maPhone||clienteSalvo().phone||'';
  c.innerHTML='<button class="bback" onclick="bRestoreBooking()" type="button">← Voltar</button>'
    +'<div class="card" style="margin:12px 0;">'
      +'<h2 class="btitle" style="font-size:20px;">'+ic('calendar',18)+' Meus agendamentos</h2>'
      +'<p class="bhint">Digite o telefone usado no agendamento para ver, remarcar ou cancelar.</p>'
      +'<div class="fld"><label>Telefone / WhatsApp</label><input id="ma-phone" type="tel" placeholder="(37) 99999-9999" autocomplete="tel" value="'+sanitize(tel)+'"></div>'
      +'<p id="ma-err" class="ferr" style="min-height:18px;margin-bottom:10px;"></p>'
      +'<button class="btn btn-p btn-block" id="ma-btn" onclick="bMyApptsSearch()" type="button">Buscar meus agendamentos</button>'
    +'</div>';
  bIrPara('bc');
  if(auto&&tel) bMyApptsSearch(); else setTimeout(()=>{ const el=$i('ma-phone'); if(el) el.focus(); },150);
}
async function bMyApptsSearch(){
  const raw=($i('ma-phone').value||'').trim(), err=$i('ma-err');
  err.textContent='';
  if(raw.replace(/\D/g,'').length<8){ err.textContent='Digite um telefone válido.'; return; }
  const btn=$i('ma-btn'); if(btn){ btn.disabled=true; btn.textContent='Buscando…'; }
  try{
    /* O filtro por telefone acontece no banco: o navegador nunca recebe agendamentos de outras pessoas. */
    S.maPhone=raw;
    const [appts,fid,aval]=await Promise.all([
      _db('POST','rpc/buscar_agendamentos',{},{p_shop:S.bShop.id,p_phone:raw}),
      _db('POST','rpc/fidelidade_cliente',{},{p_shop:S.bShop.id,p_phone:raw}).catch(()=>null),
      _db('POST','rpc/buscar_para_avaliar',{},{p_shop:S.bShop.id,p_phone:raw}).catch(()=>[]),
    ]);
    renderMyAppts(appts||[],raw,fid,aval||[]);
  }catch(e){
    err.textContent='Erro ao buscar: '+e.message;
    if(btn){ btn.disabled=false; btn.textContent='Buscar meus agendamentos'; }
  }
}
function fidelidadeHTML(f){
  if(!f||!f.ativo) return '';
  const meta=f.meta, saldo=Math.min(f.saldo,meta), falta=meta-saldo;
  let selos=''; for(let i=1;i<=meta;i++) selos+='<span class="selo-f'+(i<=saldo?' on':'')+'">'+(i<=saldo?'✂':i)+'</span>';
  return '<div class="fid-card"><div class="fid-hd">'+ic('star',16)+' Cartão fidelidade</div>'
    +'<div class="fid-selos">'+selos+'</div>'
    +'<p>'+(falta<=0?'<b>Parabéns! Você ganhou: '+sanitize(f.premio||'um prêmio')+'.</b> Avise o barbeiro no próximo atendimento.'
      :'Faltam <b>'+falta+'</b> atendimento'+(falta>1?'s':'')+' para ganhar <b>'+sanitize(f.premio||'um prêmio')+'</b>.')+'</p></div>';
}
function renderMyAppts(appts,phone,fid,aval){
  const c=$i('bc'); if(!c) return;
  const ch=S.bShop.cancel_hours!=null?S.bShop.cancel_hours:2;
  const cards=appts.map(a=>{
    const pode=canCancel(a.date,a.time,ch);
    return '<div class="appt-card">'
      +'<div class="appt-card-header"><span class="appt-card-name">'+sanitize(a.service_name)+'</span><span class="appt-status">'+ic('check',13)+(a.remarcado_em?' Remarcado':' Confirmado')+'</span></div>'
      +'<div class="appt-card-row"><span>'+ic('calendar',15)+'</span><strong>'+fDate(a.date)+'</strong></div>'
      +'<div class="appt-card-row"><span>'+ic('clock',15)+'</span><strong class="mono">'+sanitize(a.time)+'</strong></div>'
      +'<div class="appt-card-row"><span>'+ic('ticket',15)+'</span><span>Senha: <strong class="mono">'+sanitize(a.ticket_number)+'</strong></span></div>'
      +(pode
        ?'<div class="appt-acoes"><button class="btn btn-g btn-sm" onclick="bIniciarRemarcar(\''+a.id+'\')" type="button">'+ic('refresh',14)+' Remarcar</button><button class="btn btn-r btn-sm" onclick="bCancelAppt(\''+a.id+'\')" type="button">Cancelar</button></div>'
        :'<p class="appt-prazo">'+ic('alert',13)+' Alterações só até '+ch+'h antes. Fale com a barbearia.</p>')
      +'</div>';
  }).join('');
  const avalHTML=aval.length?'<div class="card" style="margin-top:14px;"><p style="font-weight:700;margin-bottom:8px;">'+ic('star',15)+' Como foi seu atendimento?</p>'
    +aval.map(a=>'<button class="aval-item" type="button" onclick="bAvaliar(\''+a.id+'\')"><span>'+sanitize(a.service_name)+' · '+fDate(a.date).split(' ')[0]+'</span><span class="aval-cta">Avaliar →</span></button>').join('')+'</div>':'';
  S.maAppts=appts;
  c.innerHTML='<button class="bback" onclick="bMyAppts()" type="button">← Buscar outro telefone</button>'
    +fidelidadeHTML(fid)
    +'<div class="ma-hd"><h2 class="btitle" style="font-size:20px;margin:0;">Próximos horários</h2><span>'+appts.length+'</span></div>'
    +(cards||'<div class="empty">Nenhum agendamento futuro para <b>'+sanitize(phone)+'</b>.</div>')
    +avalHTML
    +'<button class="btn btn-p btn-block" style="margin-top:16px;" onclick="bRestoreBooking()" type="button">Fazer novo agendamento</button>';
  bIrPara('bc');
}
function bCancelAppt(id){
  const a=(S.maAppts||[]).find(x=>x.id===id); if(!a) return;
  showModal('<h3>Cancelar agendamento?</h3><p class="modal-sub">'+sanitize(a.service_name)+' · '+fDate(a.date)+' às '+sanitize(a.time)+'<br>O horário será liberado. Esta ação não pode ser desfeita.</p>'
    +'<div class="modal-footer"><button class="btn btn-g" onclick="closeModal()" type="button">Voltar</button><button class="btn btn-r" onclick="bConfirmCancelAppt(\''+id+'\')" type="button">Confirmar cancelamento</button></div>');
}
async function bConfirmCancelAppt(id){
  closeModal();
  try{
    const ok=await _db('POST','rpc/cancelar_agendamento',{},{p_id:id,p_phone:S.maPhone});
    if(ok!==true){ toastErr('Não foi possível cancelar. Verifique o prazo permitido.'); return; }
    toastOk('Agendamento cancelado.');
    bMyAppts(true);
  }catch(e){ toastErr('Erro ao cancelar: '+e.message); }
}

/* ── REMARCAR ── */
function bIniciarRemarcar(id){
  const a=(S.maAppts||[]).find(x=>x.id===id); if(!a) return;
  S.remarcar=a; S.sel=emptysel(); S.sel.date=a.date;
  const bb=$i('bbar'); if(bb) bb.style.display='none';
  b2($i('bc')); bIrPara('bc');
}
function bConfirmarRemarcar(){
  const a=S.remarcar;
  showModal('<h3>Remarcar para '+fDate(S.sel.date).split(' ')[0]+' às '+S.sel.time+'?</h3><p class="modal-sub">'+sanitize(a.service_name)+'<br>De: '+fDate(a.date)+' às '+sanitize(a.time)+'</p>'
    +'<p id="rm-err" class="ferr" style="min-height:18px;"></p>'
    +'<div class="modal-footer"><button class="btn btn-g" type="button" onclick="closeModal()">Escolher outro</button><button class="btn btn-p" id="rm-btn" type="button" onclick="bExecutarRemarcar()">Remarcar</button></div>');
}
async function bExecutarRemarcar(){
  const a=S.remarcar, btn=$i('rm-btn'), err=$i('rm-err');
  btn.disabled=true; btn.textContent='Remarcando…';
  try{
    const r=await _db('POST','rpc/remarcar_agendamento',{},{p_id:a.id,p_phone:S.maPhone,p_date:S.sel.date,p_time:S.sel.time});
    closeModal();
    S.sel.name=clienteSalvo().name||''; S.sel.svc={name:a.service_name,price:a.price};
    S.remarcar=null;
    bTicket(r.ticket_number,'Remarcado');
  }catch(e){
    const m=String(e.message||'');
    err.textContent=/ocupado/i.test(m)?'Esse horário acabou de ser ocupado.':/prazo/i.test(m)?'O prazo para remarcar já passou.':/bloqueado/i.test(m)?'Horário bloqueado.':'Erro: '+m;
    btn.disabled=false; btn.textContent='Remarcar';
    if(/ocupado|bloqueado/i.test(m)) bCarregarHorarios();
  }
}

/* ── AVALIAR ── */
async function bAvaliar(id){
  let a;
  try{ a=await _db('POST','rpc/agendamento_para_avaliar',{},{p_appointment:id}); }catch(e){ a=null; }
  if(!a||!a.id){ toastErr('Atendimento não encontrado.'); return; }
  if(a.ja_avaliado){ showModal('<h3>Obrigado!</h3><p class="modal-sub">Esse atendimento já foi avaliado.</p><div class="modal-footer"><button class="btn btn-p" type="button" onclick="closeModal()">Fechar</button></div>'); return; }
  if(!a.pode){ showModal('<h3>Avaliação indisponível</h3><p class="modal-sub">Dá para avaliar depois do atendimento, por até 60 dias.</p><div class="modal-footer"><button class="btn btn-p" type="button" onclick="closeModal()">Fechar</button></div>'); return; }
  S.avNota=0;
  showModal('<h3>Como foi seu atendimento?</h3><p class="modal-sub">'+sanitize(a.service_name)+' · '+fDate(a.date)+'</p>'
    +'<div class="av-estrelas" id="av-est">'+[1,2,3,4,5].map(n=>'<button type="button" data-n="'+n+'" onclick="bNota('+n+')" aria-label="'+n+' estrela'+(n>1?'s':'')+'">★</button>').join('')+'</div>'
    +'<div class="fld"><label>Comentário (opcional)</label><textarea id="av-com" maxlength="500" rows="3" placeholder="Conte como foi"></textarea></div>'
    +'<p id="av-err" class="ferr" style="min-height:18px;"></p>'
    +'<div class="modal-footer"><button class="btn btn-g" type="button" onclick="closeModal()">Agora não</button><button class="btn btn-p" id="av-btn" type="button" onclick="bEnviarAvaliacao(\''+a.id+'\')">Enviar</button></div>');
}
function bNota(n){ S.avNota=n; document.querySelectorAll('#av-est button').forEach(b=>b.classList.toggle('on',+b.dataset.n<=n)); }
async function bEnviarAvaliacao(id){
  const err=$i('av-err'), btn=$i('av-btn');
  if(!S.avNota){ err.textContent='Escolha de 1 a 5 estrelas.'; return; }
  btn.disabled=true;
  try{
    await _db('POST','rpc/avaliar',{},{p_appointment:id,p_nota:S.avNota,p_comentario:($i('av-com').value||'').trim()});
    closeModal(); toastOk('Obrigado pela avaliação!');
    try{ S.bAvals=await dbGet('avaliacoes',{'shop_id':'eq.'+S.bShop.id,'oculta':'eq.false','order':'criado_em.desc','limit':50,'select':'nota,comentario,nome,criado_em'})||[]; }catch(e){}
    const info=document.querySelector('.vt-info'); if(info) info.innerHTML=bInfoHTML();
  }catch(e){ err.textContent='Erro: '+e.message; btn.disabled=false; }
}
