/* Fluxo público de agendamento do cliente e "Meus agendamentos". */
/* ── BOOKING ── */
async function loadBooking(slug){
  if(!slug){ document.getElementById('app').innerHTML='<div class="loadscreen"><p style="color:var(--red);">Link inválido.</p></div>'; return; }
  try{
    const [shops]=await Promise.all([
      fetch(SUPABASE_URL+'/rest/v1/shops?select=*&slug=eq.'+encodeURIComponent(slug),{headers:{'apikey':REST_KEY,'Authorization':'Bearer '+REST_KEY}}).then(r=>r.json())
    ]);
    const shop=(shops&&shops[0])||null;
    if(!shop){ document.getElementById('app').innerHTML='<div class="loadscreen"><p style="color:var(--red);">Barbearia não encontrada.</p><button class="btn btn-g" style="margin-top:14px;" onclick="showLanding()" type="button">← Voltar</button></div>'; return; }
    const [svcs,scheds]=await Promise.all([
      dbGet('services',{'shop_id':'eq.'+shop.id,'active':'eq.true','order':'sort_order','select':'*'}),
      dbGet('schedules',{'shop_id':'eq.'+shop.id,'order':'day_of_week','select':'*'}),
    ]);
    S.bShop=shop; S.bSvcs=svcs||[]; S.bScheds=scheds||[]; S.sel=emptysel(); S.lastApptId=null;
    favSincronizar(shop);
    document.title=shop.name+' — Agendamento online';
    if(!S.bSvcs.length){ document.getElementById('app').innerHTML='<div class="loadscreen"><p style="color:var(--muted);">Barbearia sem serviços cadastrados.</p></div>'; return; }
    bRender(1);
  }catch(e){
    document.getElementById('app').innerHTML='<div class="loadscreen"><p style="color:var(--red);">Erro ao carregar: '+sanitize(e.message)+'</p><button class="btn btn-g" style="margin-top:14px;" onclick="location.reload()" type="button">Tentar novamente</button></div>';
  }
}

function bHeroHTML(){
  const sh=S.bShop;
  const items=[];
  if(sh.address) items.push('<div class="bshop-info-item">'+ic('pin',15)+' '+sanitize(sh.address)+'</div>');
  if(sh.instagram){ const igHandle=sh.instagram.replace(/^@+/,'').trim(); items.push('<div class="bshop-info-item"><svg width="17" height="17" viewBox="0 0 32 32" fill="currentColor" style="flex-shrink:0;vertical-align:middle"><path d="M16 2.882c4.271 0 4.778.016 6.462.093 1.56.071 2.406.332 2.969.55a4.955 4.955 0 0 1 1.837 1.196 4.955 4.955 0 0 1 1.196 1.837c.219.563.48 1.41.55 2.969.078 1.684.094 2.19.094 6.462s-.016 4.778-.094 6.462c-.07 1.56-.331 2.406-.55 2.969a4.955 4.955 0 0 1-1.196 1.837 4.955 4.955 0 0 1-1.837 1.196c-.563.219-1.41.48-2.969.55-1.683.078-2.19.094-6.462.094s-4.778-.016-6.462-.094c-1.56-.07-2.406-.331-2.969-.55a4.955 4.955 0 0 1-1.837-1.196 4.955 4.955 0 0 1-1.196-1.837c-.219-.563-.48-1.41-.55-2.969C2.898 20.778 2.882 20.271 2.882 16s.016-4.778.093-6.462c.071-1.56.332-2.406.55-2.969A4.955 4.955 0 0 1 4.72 4.732a4.955 4.955 0 0 1 1.838-1.197c.562-.218 1.409-.479 2.968-.55C11.222 2.898 11.729 2.882 16 2.882M16 0c-4.344 0-4.888.018-6.592.096-1.7.078-2.86.347-3.878.74a7.835 7.835 0 0 0-2.833 1.845A7.835 7.835 0 0 0 .852 5.514C.458 6.532.19 7.693.112 9.393.033 11.097 0 11.64 0 16s.018 4.903.096 6.607c.078 1.7.347 2.86.74 3.878a7.835 7.835 0 0 0 1.845 2.833 7.835 7.835 0 0 0 2.833 1.845c1.018.393 2.178.662 3.878.74C11.097 31.982 11.64 32 16 32s4.903-.018 6.607-.096c1.7-.078 2.86-.347 3.878-.74a7.835 7.835 0 0 0 2.833-1.845 7.835 7.835 0 0 0 1.845-2.833c.393-1.018.662-2.178.74-3.878C31.982 20.903 32 20.36 32 16s-.018-4.903-.096-6.607c-.078-1.7-.347-2.86-.74-3.878a7.835 7.835 0 0 0-1.845-2.833A7.835 7.835 0 0 0 26.486.852C25.468.458 24.307.19 22.607.112 20.903.033 20.36 0 16 0zm0 7.784a8.216 8.216 0 1 0 0 16.432 8.216 8.216 0 0 0 0-16.432zm0 13.549a5.333 5.333 0 1 1 0-10.666 5.333 5.333 0 0 1 0 10.666zm10.155-13.878a1.92 1.92 0 1 1-3.84 0 1.92 1.92 0 0 1 3.84 0z"/></svg> <a href="https://www.instagram.com/'+igHandle+'" target="_blank" rel="noopener">@'+igHandle+'</a></div>'); }
  if(sh.whatsapp) items.push('<div class="bshop-info-item"><svg width="17" height="17" viewBox="0 0 32 32" fill="currentColor" style="flex-shrink:0;vertical-align:middle"><path d="M16 0C7.163 0 0 7.163 0 16c0 2.822.736 5.478 2.027 7.788L0 32l8.418-2.004A15.938 15.938 0 0 0 16 32c8.837 0 16-7.163 16-16S24.837 0 16 0zm0 29.333a13.27 13.27 0 0 1-6.756-1.843l-.484-.287-5.002 1.191 1.234-4.867-.316-.5A13.267 13.267 0 0 1 2.667 16C2.667 8.636 8.636 2.667 16 2.667S29.333 8.636 29.333 16 23.364 29.333 16 29.333zm7.27-9.778c-.398-.199-2.354-1.161-2.72-1.294-.365-.133-.631-.199-.897.2-.265.398-1.029 1.294-1.261 1.56-.232.265-.465.298-.863.1-.398-.2-1.682-.62-3.204-1.977-1.184-1.057-1.983-2.362-2.215-2.76-.232-.398-.025-.613.174-.811.179-.178.398-.465.597-.697.2-.232.266-.398.399-.664.133-.265.066-.497-.033-.696-.1-.199-.897-2.162-1.229-2.96-.324-.777-.652-.672-.897-.684l-.764-.013c-.266 0-.697.1-1.062.497-.365.398-1.395 1.362-1.395 3.32s1.428 3.85 1.627 4.116c.2.265 2.81 4.29 6.808 6.018.952.411 1.695.657 2.273.841.955.304 1.824.261 2.511.158.766-.114 2.354-.962 2.686-1.891.333-.93.333-1.727.233-1.892-.1-.164-.365-.265-.763-.464z"/></svg> <a href="https://wa.me/'+fmtWA(sh.whatsapp)+'" target="_blank">'+sanitize(sh.whatsapp)+'</a></div>');
  return '<div class="stripe"></div>'
    +'<header class="bhero"><div class="bhero-inner">'
    +'<div class="b-icon" style="width:60px;height:60px;"><img src="'+LOGO_B64+'" style="width:60px;height:60px;object-fit:contain;" alt="Central Barber"></div>'
    +'<h1 class="bshop-name">'+sanitize(sh.name)+'</h1>'
    +'<p class="bshop-sub">BARBEARIA</p>'
    +(sh.barber_name?'<p class="bshop-barber">com '+sanitize(sh.barber_name)+'</p>':'')
    +(items.length?'<div class="bshop-info">'+items.join('')+'</div>':'')
    +'<div class="bshop-acoes">'
      +'<button id="fav-btn" class="bshop-acao'+(favTem(sh.slug)?' on':'')+'" type="button" aria-pressed="'+(favTem(sh.slug)?'true':'false')+'" onclick="favAlternar()">'+ic('heart',15)+(favTem(sh.slug)?' Salva':' Salvar')+'</button>'
      +'<button class="bshop-acao" type="button" onclick="compartilhar(S.bShop)">'+ic('share',15)+' Compartilhar</button>'
    +'</div>'
    +'</div><div style="text-align:center;padding:10px 0 4px;"><button onclick="showLanding()" type="button" style="background:none;border:none;color:rgba(255,255,255,.35);font-size:12.5px;cursor:pointer;touch-action:manipulation;padding:6px 12px;">&larr; Voltar ao in&iacute;cio</button></div></header>';
}
function bBar(cur){
  return '<div class="steps-bar">'+['Serviço','Data','Horário','Dados','Confirmar'].map((_,i)=>{
    const n=i+1, c=n===cur?'sdot on':n<cur?'sdot done':'sdot', l=n<5?'<div class="sline '+(n<cur?'done':'')+'"></div>':'';
    return '<div class="sdot-wrap"><div class="'+c+'">'+n+'</div>'+l+'</div>';
  }).join('')+'</div>';
}
function bRender(step){
  clearOverlays();
  document.getElementById('app').innerHTML='<div class="bwrap">'+bHeroHTML()+'<div id="bbar">'+bBar(step)+'</div><main class="bmain"><div id="bc"></div></main><div style="padding:8px 24px 28px;text-align:center;"><button onclick=\"bMyAppts()\" type=\"button\" style=\"background:none;border:none;color:var(--muted);font-size:13.5px;cursor:pointer;text-decoration:underline;padding:8px;touch-action:manipulation;\">&#9679; Ver meus agendamentos</button><div style=\"margin-top:6px;font-size:11px;color:var(--subtle);">Central Barber</div></div></div>';
  bStep(step);
}
function bGoTo(step){ const bb=$i('bbar');if(bb)bb.innerHTML=bBar(step); bStep(step); window.scrollTo({top:0,behavior:'smooth'}); }
function bStep(step){ const c=$i('bc');if(!c)return; if(step===1)b1(c);else if(step===2)b2(c);else if(step===3)b3(c);else if(step===4)b4(c);else b5(c); }

function b1(c){
  c.innerHTML='<h2 class="btitle">Escolha o serviço</h2><p class="bhint">Toque em um serviço para continuar.</p><div id="bsl"></div>'
    +'<div style="margin-top:20px;padding-top:20px;border-top:1.5px solid var(--line);">'
    +'<button onclick="bMyAppts()" type="button" style="width:100%;padding:14px 16px;border-radius:10px;border:1.5px solid var(--gold);background:transparent;color:var(--gold);font-family:Raleway,sans-serif;font-weight:700;font-size:14.5px;cursor:pointer;display:flex;align-items:center;justify-content:center;gap:8px;touch-action:manipulation;">'
    +ic('phone',15)+' Ver meus agendamentos</button>'
    +'</div>';
  const list=$i('bsl');
  S.bSvcs.forEach(sv=>{
    const btn=document.createElement('button'); btn.className='svc-card'; btn.type='button';
    btn.innerHTML='<div><p class="scname">'+sanitize(sv.name)+'</p><p class="scmeta">'+sv.duration+' min</p></div><div class="scprice">'+fPrice(sv.price)+'</div>';
    btn.onclick=()=>{S.sel.svcId=sv.id;S.sel.svc=sv;S.sel.date=null;S.sel.time=null;bGoTo(2);};
    list.appendChild(btn);
  });
}
function b2(c){
  const sh=S.bShop;
  const closed=(sh.closed_days||'0,1').split(',').filter(Boolean).map(Number);
  const dayNames=['Domingo','Segunda-feira','Terça-feira','Quarta-feira','Quinta-feira','Sexta-feira','Sábado'];
  const info=closed.length?closed.map(d=>dayNames[d]).join(', '):'--';
  const minD=today(), maxD=(()=>{const d=new Date();d.setDate(d.getDate()+60);return d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate());})();
  c.innerHTML='<button class="bback" onclick="bGoTo(1)" type="button">← Trocar serviço</button><h2 class="btitle">Escolha a data</h2><p class="bhint">Fechado: '+sanitize(info)+'.</p><div class="fld"><input type="date" id="b-date" min="'+minD+'" max="'+maxD+'" value="'+(S.sel.date||'')+'"></div><p id="bclosed" class="ferr" style="display:none;">Fechado nesse dia. Escolha outra data.</p>';
  $i('b-date').onchange=()=>{
    const val=$i('b-date').value; if(!val) return;
    const dow=new Date(val+'T00:00:00').getDay();
    const sched=S.bScheds.find(s=>s.day_of_week===dow);
    const isOpen=sched?sched.is_open:!closed.includes(dow);
    if(!isOpen){$i('bclosed').style.display='block';return;}
    $i('bclosed').style.display='none'; S.sel.date=val; S.sel.time=null; bGoTo(3);
  };
}
async function b3(c){
  const sv=S.sel.svc, sh=S.bShop;
  c.innerHTML='<button class="bback" onclick="bGoTo(2)" type="button">← Trocar data</button><h2 class="btitle">Escolha o horário</h2><p class="bhint">'+fDate(S.sel.date)+' · '+sanitize(sv.name)+' ('+sv.duration+' min)</p><div id="bsl"><div class="mini-load"><div class="spinner"></div></div></div>';
  try{
    const dow=new Date(S.sel.date+'T00:00:00').getDay();
    const sched=S.bScheds.find(s=>s.day_of_week===dow);
    const openM=toMin(sched?sched.open_time:sh.open_time||'09:00');
    const closeM=toMin(sched?sched.close_time:sh.close_time||'19:00');
    const lsM=toMin(sched?sched.lunch_start:sh.lunch_start||'12:00');
    const leM=toMin(sched?sched.lunch_end:sh.lunch_end||'13:30');
    const interval=sh.slot_interval||30;
    const isToday=S.sel.date===today();
    const nowM=new Date().getHours()*60+new Date().getMinutes()+15;
    const [appts,blocks]=await Promise.all([
      dbGet('public_busy_slots',{'shop_id':'eq.'+sh.id,'date':'eq.'+S.sel.date,'select':'time,duration'}),
      dbGet('blocked_slots',{'shop_id':'eq.'+sh.id,'date':'eq.'+S.sel.date,'select':'time'}),
    ]);
    const wrap=$i('bsl'); if(!wrap) return;
    const fullBlock=(blocks||[]).some(b=>b.time===null);
    if(fullBlock){wrap.innerHTML='<div class="empty">Sem atendimento nesse dia.<br><button class="btn btn-g" style="margin-top:12px;" onclick="bGoTo(2)" type="button">Escolher outra data</button></div>';return;}
    const blockedSet=new Set((blocks||[]).map(b=>b.time).filter(Boolean));
    const slots=[];
    for(let t=openM;t+sv.duration<=closeM;t+=interval){
      if(t<leM&&t+sv.duration>lsM) continue;
      if(isToday&&t<=nowM) continue;
      if(blockedSet.has(fromMin(t))) continue;
      const busy=(appts||[]).some(a=>{const as=toMin(a.time),ae=as+a.duration;return t<ae&&(t+sv.duration)>as;});
      if(!busy) slots.push(fromMin(t));
    }
    if(!slots.length){wrap.innerHTML='<div class="empty">Nenhum horário disponível nesse dia.<br><button class="btn btn-g" style="margin-top:12px;" onclick="bGoTo(2)" type="button">Escolher outra data</button></div>';return;}
    const grid=document.createElement('div'); grid.className='slots-grid';
    slots.forEach(t=>{
      const btn=document.createElement('button'); btn.className='slot-btn mono'; btn.textContent=t; btn.type='button';
      btn.onclick=()=>{S.sel.time=t;bGoTo(4);}; grid.appendChild(btn);
    });
    wrap.innerHTML=''; wrap.appendChild(grid);
  }catch(e){
    const wrap=$i('bsl'); if(wrap) wrap.innerHTML='<div class="empty">'+ic('alert',15)+' Erro ao carregar horários: '+sanitize(e.message)+'<br><button class="btn btn-g" style="margin-top:12px;" onclick="bGoTo(2)" type="button">Voltar</button></div>';
  }
}
function b4(c){
  c.innerHTML='<button class="bback" onclick="bGoTo(3)" type="button">← Trocar horário</button><h2 class="btitle">Seus dados</h2><p class="bhint">Para confirmarmos seu horário.</p>'
    +'<div class="fld"><label>Nome completo *</label><input id="b-name" type="text" placeholder="Seu nome completo" value="'+sanitize(S.sel.name)+'" autocomplete="name"></div>'
    +'<div class="fld"><label>Telefone / WhatsApp *</label><input id="b-phone" type="tel" placeholder="(37) 99999-9999" value="'+sanitize(S.sel.phone)+'" autocomplete="tel"></div>'
    +'<p id="b4err" class="ferr" style="min-height:18px;margin-bottom:10px;"></p>'
    +'<button class="btn btn-p btn-block" onclick="b4next()" type="button">Revisar agendamento</button>';
}
function b4next(){
  const name=($i('b-name').value||'').trim(), phone=($i('b-phone').value||'').trim(), err=$i('b4err');
  err.textContent='';
  if(name.length<2){err.textContent='Digite seu nome completo.';return;}
  if(phone.replace(/\D/g,'').length<10){err.textContent='Telefone inválido (mínimo 10 dígitos).';return;}
  S.sel.name=name; S.sel.phone=phone; bGoTo(5);
}
function b5(c){
  const sv=S.sel.svc;
  c.innerHTML='<button class="bback" onclick="bGoTo(4)" type="button">← Editar dados</button><h2 class="btitle">Confirme</h2>'
    +'<div class="sum-card">'
    +'<div class="sum-row"><span>Serviço</span><span>'+sanitize(sv.name)+'</span></div>'
    +'<div class="sum-row"><span>Data</span><span>'+fDate(S.sel.date)+'</span></div>'
    +'<div class="sum-row"><span>Horário</span><span class="mono">'+S.sel.time+'</span></div>'
    +'<div class="sum-row"><span>Duração</span><span class="mono">'+sv.duration+' min</span></div>'
    +'<div class="sum-row"><span>Valor</span><span class="mono">'+fPrice(sv.price)+'</span></div>'
    +'<div class="sum-row"><span>Nome</span><span>'+sanitize(S.sel.name)+'</span></div>'
    +'<div class="sum-row"><span>Telefone</span><span>'+sanitize(S.sel.phone)+'</span></div>'
    +'</div>'
    +'<p id="b5err" class="ferr" style="margin:10px 0;min-height:18px;"></p>'
    +'<button class="btn btn-p btn-block" id="b5btn" onclick="bConfirm()" type="button">Confirmar agendamento</button>';
}
async function bConfirm(){
  const btn=$i('b5btn'), err=$i('b5err');
  btn.disabled=true; btn.textContent='Confirmando…'; err.textContent='';
  try{
    const sh=S.bShop, sv=S.sel.svc;
    /* Toda a validação (serviço, data, bloqueio, sobreposição) acontece no banco.
       Isso elimina a corrida entre dois clientes no mesmo horário. */
    const r=await _db('POST','rpc/criar_agendamento',{},{
      p_shop:sh.id, p_service:sv.id, p_date:S.sel.date,
      p_time:S.sel.time, p_name:S.sel.name, p_phone:S.sel.phone
    });
    const row=Array.isArray(r)?r[0]:r;
    if(!row||!row.id) throw new Error('Resposta inesperada do servidor.');
    S.lastApptId=row.id;
    S.maPhone=S.sel.phone;
    bTicket(row.ticket_number);
  }catch(e){
    const m=String(e.message||'');
    const amigavel=/ocupado/i.test(m)?'Horário ocupado. Escolha outro.'
      :/bloqueado/i.test(m)?'Horário bloqueado. Escolha outro.'
      :/indisponivel|indisponível/i.test(m)?'Serviço indisponível. Recarregue a página.'
      :/periodo|período/i.test(m)?'Data fora do período permitido.'
      :'Erro ao confirmar: '+sanitize(m);
    err.textContent=amigavel;
    btn.disabled=false; btn.textContent='Confirmar agendamento';
    if(/ocupado|bloqueado/i.test(m)) setTimeout(()=>bGoTo(3),1600);
  }
}
function bTicket(ticket){
  const sv=S.sel.svc, sh=S.bShop;
  const bb=$i('bbar'); if(bb) bb.style.display='none';
  const c=$i('bc'); if(!c) return;
  const waMsg='Olá! Acabei de agendar um horário.\n\nNome: '+S.sel.name+'\nServiço: '+sv.name+'\nData: '+fDate(S.sel.date)+'\nHorário: '+S.sel.time+'\nValor: '+fPrice(sv.price)+'\n\nAguardo confirmação.';
  const waLink=sh.whatsapp?'https://wa.me/'+fmtWA(sh.whatsapp)+'?text='+encodeURIComponent(waMsg):null;
  c.innerHTML='<div style="margin-top:14px;">'
    +'<div class="ticket">'
    +'<div class="ticket-m"><div class="tsuccess">'+ic('check',15)+' Confirmado</div><h3>'+sanitize(sv.name)+'</h3>'
    +'<div class="sum-card" style="border:none;padding:0;">'
    +'<div class="sum-row"><span>Data</span><span>'+fDate(S.sel.date)+'</span></div>'
    +'<div class="sum-row"><span>Horário</span><span>'+S.sel.time+'</span></div>'
    +'<div class="sum-row"><span>Nome</span><span>'+sanitize(S.sel.name)+'</span></div>'
    +'<div class="sum-row"><span>Valor</span><span>'+fPrice(sv.price)+'</span></div>'
    +'</div></div>'
    +'<div class="ticket-s"><div style="position:absolute;left:0;top:8px;bottom:8px;width:0;border-left:2px dashed rgba(242,233,214,.3);"></div><div class="tnl">SENHA</div><div class="tnum mono">'+sanitize(ticket)+'</div></div>'
    +'</div>'
    +'<div class="ticket-actions">'
    +(waLink?'<a href="'+waLink+'" target="_blank" class="btn btn-wa btn-block"><svg width="17" height="17" viewBox="0 0 32 32" fill="currentColor" style="flex-shrink:0;vertical-align:middle"><path d="M16 0C7.163 0 0 7.163 0 16c0 2.822.736 5.478 2.027 7.788L0 32l8.418-2.004A15.938 15.938 0 0 0 16 32c8.837 0 16-7.163 16-16S24.837 0 16 0zm0 29.333a13.27 13.27 0 0 1-6.756-1.843l-.484-.287-5.002 1.191 1.234-4.867-.316-.5A13.267 13.267 0 0 1 2.667 16C2.667 8.636 8.636 2.667 16 2.667S29.333 8.636 29.333 16 23.364 29.333 16 29.333zm7.27-9.778c-.398-.199-2.354-1.161-2.72-1.294-.365-.133-.631-.199-.897.2-.265.398-1.029 1.294-1.261 1.56-.232.265-.465.298-.863.1-.398-.2-1.682-.62-3.204-1.977-1.184-1.057-1.983-2.362-2.215-2.76-.232-.398-.025-.613.174-.811.179-.178.398-.465.597-.697.2-.232.266-.398.399-.664.133-.265.066-.497-.033-.696-.1-.199-.897-2.162-1.229-2.96-.324-.777-.652-.672-.897-.684l-.764-.013c-.266 0-.697.1-1.062.497-.365.398-1.395 1.362-1.395 3.32s1.428 3.85 1.627 4.116c.2.265 2.81 4.29 6.808 6.018.952.411 1.695.657 2.273.841.955.304 1.824.261 2.511.158.766-.114 2.354-.962 2.686-1.891.333-.93.333-1.727.233-1.892-.1-.164-.365-.265-.763-.464z"/></svg> Confirmar no WhatsApp</a>':'')
    +'<button class="btn btn-r btn-block" onclick="cancelBooking()" type="button">Cancelar agendamento</button>'
    +'<button class="btn btn-g btn-block" onclick="S.sel=emptysel();S.lastApptId=null;const bb=$i(\'bbar\');if(bb){bb.style.display=\'\';bb.innerHTML=bBar(1);}bStep(1);" type="button">Fazer outro agendamento</button>'
    +'</div></div>';
  window.scrollTo({top:0,behavior:'smooth'});
}
function cancelBooking(){
  if(!S.lastApptId){ toastErr('ID do agendamento não encontrado.'); return; }
  showModal('<h3>Cancelar agendamento?</h3><p class="modal-sub">O horário será liberado e a ação não poderá ser desfeita.</p><div class="modal-footer"><button class="btn btn-g" onclick="closeModal()" type="button">Voltar</button><button class="btn btn-r" onclick="confirmCancelBooking()" type="button">Confirmar cancelamento</button></div>');
}
async function confirmCancelBooking(){
  closeModal();
  try{
    var ok=await _db('POST','rpc/cancelar_agendamento',{},{p_id:S.lastApptId,p_phone:S.maPhone||S.sel.phone});
    if(ok!==true){ toastErr('Não foi possível cancelar. Verifique o prazo permitido.'); return; }
    S.lastApptId=null;
    const c=$i('bc'); if(!c) return;
    c.innerHTML='<div style="text-align:center;padding:40px 20px;">'
      +'<div style="color:var(--green);margin-bottom:12px;">'+ic('check',44)+'</div>'
      +'<h2 style="font-family:Archivo Black,sans-serif;font-size:24px;color:var(--text);font-weight:400;">Agendamento cancelado</h2>'
      +'<p style="color:var(--muted);margin:10px 0 24px;font-size:14.5px;">Seu horário foi liberado com sucesso.</p>'
      +'<button class="btn btn-p" onclick="S.sel=emptysel();const bb=$i(\'bbar\');if(bb){bb.style.display=\'\';bb.innerHTML=bBar(1);}bStep(1);" type="button">Fazer novo agendamento</button>'
      +'</div>';
    window.scrollTo({top:0,behavior:'smooth'});
  }catch(e){ toastErr('Erro ao cancelar: '+e.message); }
}

/* -- MEUS AGENDAMENTOS -- */
function bMyAppts(){
  var bb=$i('bbar'); if(bb) bb.style.display='none';
  var c=$i('bc'); if(!c) return;
  c.innerHTML=
    '<button class="bback" onclick="bRestoreBooking()" type="button">← Voltar</button>'
    +'<div class="card" style="margin:12px 0;">'
      +'<h2 style="font-family:Archivo Black,sans-serif;font-size:20px;font-weight:400;color:var(--text);margin-bottom:6px;">'+ic('phone',18)+' Meus Agendamentos</h2>'
      +'<p style="font-size:13.5px;color:var(--muted);margin-bottom:16px;">Digite o telefone que você usou no agendamento.</p>'
      +'<div class="fld"><label>Telefone / WhatsApp</label>'
        +'<input id="ma-phone" type="tel" placeholder="(37) 99999-9999" autocomplete="tel">'
      +'</div>'
      +'<p id="ma-err" class="ferr" style="min-height:18px;margin-bottom:10px;"></p>'
      +'<button class="btn btn-p btn-block" id="ma-btn" onclick="bMyApptsSearch()" type="button">Buscar meus agendamentos</button>'
    +'</div>';
  window.scrollTo({top:0,behavior:'smooth'});
  setTimeout(function(){var el=$i('ma-phone');if(el)el.focus();},150);
}

function bRestoreBooking(){
  var bb=$i('bbar'); if(bb) bb.style.display='';
  bGoTo(1);
}

async function bMyApptsSearch(){
  var raw=($i('ma-phone').value||'').trim();
  var err=$i('ma-err'); err.textContent='';
  var digits=raw.replace(/\D/g,'');
  if(digits.length<8){err.textContent='Digite um telefone válido.';return;}
  var btn=$i('ma-btn'); if(btn){btn.disabled=true;btn.textContent='Buscando…';}
  try{
    /* O filtro por telefone acontece no banco: o navegador nunca recebe
       agendamentos de outras pessoas. */
    S.maPhone=raw;
    var appts=await _db('POST','rpc/buscar_agendamentos',{},{
      p_shop:S.bShop.id, p_phone:raw
    });
    renderMyAppts(appts||[], raw);
  }catch(e){
    err.textContent='Erro ao buscar: '+sanitize(e.message);
  }finally{
    if(btn){btn.disabled=false;btn.textContent='Buscar meus agendamentos';}
  }
}

function renderMyAppts(appts, phone){
  var c=$i('bc'); if(!c) return;
  if(!appts.length){
    c.innerHTML=
      '<button class="bback" onclick="bMyAppts()" type="button">← Buscar outro telefone</button>'
      +'<div class="mappts-empty">'
        +'<div class="mappts-emoji" style="color:var(--subtle);">'+ic('calendar',44)+'</div>'
        +'<h2 style="font-family:Archivo Black,sans-serif;font-size:22px;font-weight:400;color:var(--text);margin-bottom:8px;">Nenhum agendamento</h2>'
        +'<p style="font-size:14px;color:var(--muted);line-height:1.6;">Não encontramos agendamentos futuros para o telefone <strong>'+sanitize(phone)+'</strong>.<br><br>Verifique se o número está correto ou faça um novo agendamento.</p>'
        +'<button class="btn btn-g" style="margin-top:20px;" onclick="bMyAppts()" type="button">Tentar outro número</button>'
        +'<button class="btn btn-p btn-block" style="margin-top:10px;" onclick="bRestoreBooking()" type="button">Fazer um agendamento</button>'
      +'</div>';
    window.scrollTo({top:0,behavior:'smooth'}); return;
  }
  var now=new Date(); var nowMin=now.getHours()*60+now.getMinutes();
  var list=appts.map(function(a){
    var isPast=(a.date<today())||(a.date===today()&&toMin(a.time)<nowMin);
    var cancelHours=S.bShop&&S.bShop.cancel_hours!=null?S.bShop.cancel_hours:2;
    var allowCancel=!isPast&&canCancel(a.date,a.time,cancelHours);
    var cancelBtn=isPast
      ?'<p style="font-size:12px;color:var(--muted);margin-top:8px;text-align:center;">Agendamento já realizado</p>'
      :allowCancel
        ?'<button class="btn btn-r btn-block" style="margin-top:12px;font-size:13.5px;" onclick="bCancelAppt(\''+a.id+'\',\''+sanitize(a.ticket_number)+'\',\''+a.date+'\',\''+a.time+'\')" type="button">Cancelar agendamento</button>'
        :'<p style="font-size:12.5px;color:var(--red);margin-top:8px;text-align:center;">'+ic('alert',13)+' Cancelamento indisponível<br><span style="color:var(--muted);font-size:11.5px;">Prazo de '+cancelHours+'h já encerrado</span></p>';
    return '<div class="appt-card">'
      +'<div class="appt-card-header">'
        +'<span class="appt-card-name">'+sanitize(a.service_name)+'</span>'
        +'<span class="appt-status">'+ic('check',13)+' Confirmado</span>'
      +'</div>'
      +'<div class="appt-card-row"><span>'+ic('calendar',15)+'</span><strong>'+fDate(a.date)+'</strong></div>'
      +'<div class="appt-card-row"><span>'+ic('clock',15)+'</span><strong class="mono">'+sanitize(a.time)+'</strong></div>'
      +'<div class="appt-card-row"><span>'+ic('money',15)+'</span><span class="mono">'+fPrice(a.price)+'</span></div>'
      +'<div class="appt-card-row"><span>'+ic('ticket',15)+'</span><span>Senha: <strong class="mono">'+sanitize(a.ticket_number)+'</strong></span></div>'
      +cancelBtn
      +'</div>';
  }).join('');
  c.innerHTML=
    '<button class="bback" onclick="bMyAppts()" type="button">← Buscar outro telefone</button>'
    +'<div style="display:flex;justify-content:space-between;align-items:center;margin:14px 0 16px;">'
      +'<h2 style="font-family:Archivo Black,sans-serif;font-size:20px;font-weight:400;color:var(--text);">Meus Agendamentos</h2>'
      +'<span style="font-size:13px;color:var(--muted);">'+appts.length+' encontrado'+(appts.length>1?'s':'')+'</span>'
    +'</div>'
    +list
    +'<button class="btn btn-g btn-block" style="margin-top:16px;" onclick="bRestoreBooking()" type="button">Fazer novo agendamento</button>';
  window.scrollTo({top:0,behavior:'smooth'});
}

function bCancelAppt(id, ticket, date, time){
  const cancelHours=S.bShop&&S.bShop.cancel_hours!=null?S.bShop.cancel_hours:2;
  if(!canCancel(date,time,cancelHours)){
    showModal('<h3>Não é possível cancelar</h3><p class="modal-sub">O cancelamento só é permitido com pelo menos <strong>'+cancelHours+'h</strong> de antecedência.<br>Este agendamento está próximo demais.</p><div class="modal-footer"><button class="btn btn-p" onclick="closeModal()" type="button">Entendido</button></div>');
    return;
  }
  showModal(
    '<h3>Cancelar agendamento?</h3>'
    +'<p class="modal-sub">Senha: <strong>'+sanitize(ticket)+'</strong><br>O horário será liberado. Esta ação não pode ser desfeita.</p>'
    +'<div class="modal-footer">'
      +'<button class="btn btn-g" onclick="closeModal()" type="button">Voltar</button>'
      +'<button class="btn btn-r" onclick="bConfirmCancelAppt(\''+id+'\')" type="button">Confirmar cancelamento</button>'
    +'</div>'
  );
}

async function bConfirmCancelAppt(id){
  closeModal();
  try{
    var ok=await _db('POST','rpc/cancelar_agendamento',{},{p_id:id,p_phone:S.maPhone||S.sel.phone});
    if(ok!==true){ toastErr('Não foi possível cancelar. Verifique o prazo permitido.'); return; }
    var c=$i('bc'); if(!c) return;
    c.innerHTML=
      '<div style="text-align:center;padding:40px 20px;">'
        +'<div style="color:var(--green);margin-bottom:12px;">'+ic('check',48)+'</div>'
        +'<h2 style="font-family:Archivo Black,sans-serif;font-size:24px;color:var(--green);font-weight:400;margin-bottom:10px;">Agendamento cancelado</h2>'
        +'<p style="color:var(--muted);font-size:14.5px;line-height:1.6;margin-bottom:24px;">Seu horário foi liberado com sucesso.</p>'
        +'<button class="btn btn-g" style="margin-bottom:10px;width:100%;justify-content:center;" onclick="bMyAppts()" type="button">Ver outros agendamentos</button>'
        +'<button class="btn btn-p btn-block" onclick="bRestoreBooking()" type="button">Fazer novo agendamento</button>'
      +'</div>';
    window.scrollTo({top:0,behavior:'smooth'});
  }catch(e){
    toastErr('Erro ao cancelar: '+e.message);
  }
}

