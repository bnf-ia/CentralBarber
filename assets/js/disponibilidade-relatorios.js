/* Horários, bloqueios, relatórios e configurações da barbearia. */
const DAYNAMES=['Domingo','Segunda-feira','Terça-feira','Quarta-feira','Quinta-feira','Sexta-feira','Sábado'];
async function renderAvail(){
  const b=$i('admin-body'); if(!b) return;
  b.innerHTML='<div class="mini-load"><div class="spinner"></div></div>';
  try{
    const [scheds,blocked]=await Promise.all([
      dbGet('schedules',{'shop_id':'eq.'+S.shop.id,'order':'day_of_week','select':'*'},tok()),
      dbGet('blocked_slots',{'shop_id':'eq.'+S.shop.id,'date':'gte.'+today(),'order':'date,time','select':'*'},tok()),
    ]);
    S.schedules=scheds||[]; S.blocked=blocked||[];
    const sm={}; S.schedules.forEach(s=>sm[s.day_of_week]=s);
    b.innerHTML='<h3 class="dash-sec">Horário semanal</h3><div id="sched-ed">'
      +DAYNAMES.map((day,dow)=>{
        const s=sm[dow]||{is_open:false,open_time:'09:00',close_time:'19:00',lunch_start:'12:00',lunch_end:'13:30'};
        return '<div class="sched-card '+(s.is_open?'':'closed-day')+'" id="scard-'+dow+'">'
          +'<div class="sched-hdr"><label class="sched-toggle"><input type="checkbox" id="sc-'+dow+'" '+(s.is_open?'checked':'')+' onchange="toggleDay('+dow+')"><span>'+day+'</span></label>'
          +'<span class="sched-badge '+(s.is_open?'open-badge':'closed-badge')+'" id="sbadge-'+dow+'">'+(s.is_open?'Aberto':'Fechado')+'</span></div>'
          +'<div class="sched-times" id="stimes-'+dow+'" style="'+(s.is_open?'':'display:none;')+'">'
          +'<div class="fld"><label>Abre</label><input type="time" id="so-'+dow+'" value="'+s.open_time+'"></div>'
          +'<div class="fld"><label>Fecha</label><input type="time" id="sf-'+dow+'" value="'+s.close_time+'"></div>'
          +'<div class="fld"><label>Almoço início</label><input type="time" id="sls-'+dow+'" value="'+s.lunch_start+'"></div>'
          +'<div class="fld"><label>Almoço fim</label><input type="time" id="sle-'+dow+'" value="'+s.lunch_end+'"></div>'
          +'</div></div>';
      }).join('')
      +'</div><button class="btn btn-p btn-block" style="margin-top:10px;" id="save-sched-btn" onclick="saveSchedules()" type="button">Salvar horário semanal</button>'
      +'<h3 class="dash-sec" style="margin-top:26px;">Bloqueios específicos</h3>'
      +'<p style="font-size:13.5px;color:var(--muted);margin-bottom:14px;">Bloqueie um dia inteiro ou horário específico.</p>'
      +'<div id="blist"></div>'
      +'<button class="btn btn-g btn-block" style="margin-top:8px;" onclick="openBlockModal()" type="button">+ Adicionar bloqueio</button>';
    renderBlockedList();
  }catch(e){
    const b2=$i('admin-body'); if(b2) b2.innerHTML='<div class="empty">'+ic('alert',15)+' '+sanitize(e.message)+'<br><button class="btn btn-g" style="margin-top:12px;" onclick="renderAvail()" type="button">Tentar novamente</button></div>';
  }
}
function toggleDay(dow){
  const open=$i('sc-'+dow).checked, times=$i('stimes-'+dow), card=$i('scard-'+dow), badge=$i('sbadge-'+dow);
  if(times) times.style.display=open?'':'none';
  if(card) card.classList.toggle('closed-day',!open);
  if(badge){badge.textContent=open?'Aberto':'Fechado'; badge.className='sched-badge '+(open?'open-badge':'closed-badge');}
}
async function saveSchedules(){
  if(opGuard()) return;
  const btn=$i('save-sched-btn'); if(btn){btn.disabled=true;btn.textContent='Salvando…';}
  const up=[];
  for(let d=0;d<7;d++) up.push({shop_id:S.shop.id,day_of_week:d,is_open:$i('sc-'+d)?.checked||false,open_time:$i('so-'+d)?.value||'09:00',close_time:$i('sf-'+d)?.value||'19:00',lunch_start:$i('sls-'+d)?.value||'12:00',lunch_end:$i('sle-'+d)?.value||'13:30'});
  try{
    await dbUpsert('schedules','shop_id,day_of_week',up,tok());
    toastOk('Horário salvo!');
  }catch(e){ toastErr('Erro ao salvar: '+e.message); }
  if(btn){btn.disabled=false;btn.textContent='Salvar horário semanal';}
}
function renderBlockedList(){
  const list=$i('blist'); if(!list) return;
  if(!S.blocked.length){list.innerHTML='<div class="empty">Nenhum bloqueio cadastrado.</div>';return;}
  list.innerHTML='';
  S.blocked.forEach(bl=>{
    const row=document.createElement('div'); row.className='block-row';
    row.innerHTML='<div><span style="font-weight:700;">'+new Date(bl.date+'T00:00:00').toLocaleDateString('pt-BR')+'</span> · <span style="font-family:JetBrains Mono,monospace;font-weight:600;color:var(--red);">'+(bl.time||'Dia todo')+'</span>'+(bl.reason?'<br><span style="font-size:12px;color:var(--muted);">'+sanitize(bl.reason)+'</span>':'')+'</div>'
      +'<button class="btn btn-r btn-sm" onclick="deleteBlock(\''+bl.id+'\')" type="button">×</button>';
    list.appendChild(row);
  });
}
function openBlockModal(){
  showModal(
    '<h3>Bloquear horários</h3>'
    +'<p class="modal-sub">Escolha a data e selecione os horários que deseja bloquear.</p>'
    +'<div class="fld"><label>Data *</label><input type="date" id="bd" min="'+today()+'" onchange="loadBlockSlots(this.value)"></div>'
    +'<div id="block-slots-area"></div>'
    +'<p id="bmerr" class="ferr" style="min-height:18px;margin-bottom:10px;"></p>'
    +'<div class="modal-footer"><button class="btn btn-g" onclick="closeModal()" type="button">Cancelar</button><button class="btn btn-p" id="save-block-btn" onclick="saveBlock()" type="button" disabled>Salvar bloqueios</button></div>'
  );
}

async function loadBlockSlots(date){
  if(!date) return;
  const area=$i('block-slots-area'); if(!area) return;
  const saveBtn=$i('save-block-btn'); if(saveBtn) saveBtn.disabled=true;
  area.innerHTML='<div class="mini-load"><div class="spinner"></div></div>';
  try{
    const dow=new Date(date+'T00:00:00').getDay();
    const sched=S.schedules.find(s=>s.day_of_week===dow)||{is_open:true,open_time:S.shop.open_time||'09:00',close_time:S.shop.close_time||'19:00',lunch_start:S.shop.lunch_start||'12:00',lunch_end:S.shop.lunch_end||'13:30'};
    if(!sched.is_open){
      area.innerHTML='<div class="empty" style="margin:10px 0;">Dia já fechado na agenda semanal.</div>';
      return;
    }
    const [appts,existingBlocks]=await Promise.all([
      dbGet('appointments',{'shop_id':'eq.'+S.shop.id,'date':'eq.'+date,'status':'neq.cancelled','select':'time,duration'},tok()),
      dbGet('blocked_slots',{'shop_id':'eq.'+S.shop.id,'date':'eq.'+date,'select':'id,time'},tok()),
    ]);
    const bookedSet=new Set((appts||[]).map(a=>a.time));
    const blockedSet=new Set((existingBlocks||[]).filter(b=>b.time).map(b=>b.time));
    const fullDayBlock=(existingBlocks||[]).some(b=>b.time===null);
    const openM=toMin(sched.open_time), closeM=toMin(sched.close_time);
    const lsM=toMin(sched.lunch_start), leM=toMin(sched.lunch_end);
    const interval=S.shop.slot_interval||30;
    const slots=[];
    for(let t=openM;t+interval<=closeM;t+=interval){
      if(t<leM&&t+interval>lsM) continue;
      slots.push(fromMin(t));
    }
    if(!slots.length){
      area.innerHTML='<div class="empty" style="margin:10px 0;">Nenhum horário neste dia.</div>';
      return;
    }
    // selectedToBlock = set of slots barber wants to block in this session
    window._blockDate=date;
    window._blockSelected=new Set(blockedSet);
    window._fullDayBlock=fullDayBlock;
    const html=
      '<label class="day-block-toggle" onclick="toggleFullDayBlock()">'
        +'<input type="checkbox" id="full-day-chk" '+(fullDayBlock?'checked':'')+' onclick="event.stopPropagation()">'
        +'<span>Bloquear o dia todo</span>'
      +'</label>'
      +'<div class="slot-picker-grid" id="slot-grid" style="'+(fullDayBlock?'opacity:.4;pointer-events:none;':'')+'">'+slots.map(t=>{
        const isBooked=bookedSet.has(t);
        const isBlocked=blockedSet.has(t)||fullDayBlock;
        const cls=isBooked?'slot-pick-btn already-booked':isBlocked?'slot-pick-btn to-block':'slot-pick-btn available';
        const onclick=isBooked?'':' onclick="toggleBlockSlot(this,\''+t+'\')"';
        const title=isBooked?'Já agendado por cliente':'';
        return '<button class="'+cls+'" type="button"'+onclick+' title="'+title+'">'+t+'</button>';
      }).join('')+'</div>'
      +'<p style="font-size:12px;color:var(--muted);margin-top:6px;"><span style="display:inline-block;width:8px;height:8px;border-radius:50%;background:var(--red);vertical-align:middle;"></span> Bloqueado &nbsp; <span style="display:inline-block;width:8px;height:8px;border-radius:50%;border:1.5px solid var(--muted);vertical-align:middle;"></span> Disponível &nbsp; <span style="display:inline-block;width:8px;height:8px;border-radius:50%;background:var(--muted);vertical-align:middle;"></span> Já agendado</p>';
    area.innerHTML=html;
    if(saveBtn) saveBtn.disabled=false;
  }catch(e){
    area.innerHTML='<div class="empty">'+ic('alert',15)+' Erro: '+sanitize(e.message)+'</div>';
  }
}

function toggleFullDayBlock(){
  window._fullDayBlock=!window._fullDayBlock;
  const chk=$i('full-day-chk'); if(chk) chk.checked=window._fullDayBlock;
  const grid=$i('slot-grid'); if(grid) grid.style.cssText=window._fullDayBlock?'opacity:.4;pointer-events:none;':'';
}

function toggleBlockSlot(btn, time){
  if(window._blockSelected.has(time)){
    window._blockSelected.delete(time);
    btn.className='slot-pick-btn available';
  }else{
    window._blockSelected.add(time);
    btn.className='slot-pick-btn to-block';
  }
}

async function saveBlock(){
  if(opGuard()) return;
  const date=window._blockDate;
  const err=$i('bmerr'); if(err) err.textContent='';
  if(!date){if(err) err.textContent='Selecione uma data.'; return;}
  const btn=$i('save-block-btn'); if(btn){btn.disabled=true;btn.textContent='Salvando…';}
  try{
    // Remove todos bloqueios existentes deste dia
    await dbDel('blocked_slots',{'shop_id':'eq.'+S.shop.id,'date':'eq.'+date},tok());
    // Inserir novos bloqueios
    const toInsert=[];
    if(window._fullDayBlock){
      toInsert.push({shop_id:S.shop.id,date,time:null,reason:'Dia bloqueado'});
    }else{
      window._blockSelected.forEach(time=>{
        toInsert.push({shop_id:S.shop.id,date,time,reason:null});
      });
    }
    if(toInsert.length) await dbPost('blocked_slots',toInsert,tok());
    // Recarrega lista
    const rows=await dbGet('blocked_slots',{'shop_id':'eq.'+S.shop.id,'date':'gte.'+today(),'order':'date,time','select':'*'},tok());
    S.blocked=rows||[];
    closeModal(); renderBlockedList();
    toastOk(toInsert.length?'Bloqueios salvos!':'Bloqueios removidos.');
  }catch(e){
    if(err) err.textContent='Erro: '+sanitize(e.message);
    if(btn){btn.disabled=false;btn.textContent='Salvar bloqueios';}
  }
}
async function deleteBlock(id){
  if(opGuard()) return;
  try{
    await dbDel('blocked_slots',{'id':'eq.'+id},tok());
    S.blocked=S.blocked.filter(b=>b.id!==id); renderBlockedList(); toastOk('Bloqueio removido.');
  }catch(e){ toastErr('Erro: '+e.message); }
}

/* ── Relatórios ─────────────────────────────────────────────────── */
function renderRelatorios(){
  const b=$i('admin-body'); if(!b) return;
  // Default sub-tab
  if(!S.relTab) S.relTab='analise';
  // Build month list from today back 12 months
  const months=[];
  const now=new Date();
  for(let i=0;i<12;i++){
    const d=new Date(now.getFullYear(),now.getMonth()-i,1);
    months.push(d.getFullYear()+'-'+pad(d.getMonth()+1));
  }
  if(!S.relMonth) S.relMonth=months[0];
  const monthSel=months.map(m=>{
    const [y,mo]=m.split('-');
    const name=new Date(y,mo-1,1).toLocaleDateString('pt-BR',{month:'long',year:'numeric'});
    return '<option value="'+m+'"'+(m===S.relMonth?' selected':'')+'>'+name.charAt(0).toUpperCase()+name.slice(1)+'</option>';
  }).join('');

  b.innerHTML=
    '<div style="display:flex;align-items:center;gap:10px;margin-bottom:20px;">'+
      '<button class="dn" onclick="relShiftMonth(-1)" type="button">‹</button>'+
      '<select id="rel-month-sel" onchange="S.relMonth=this.value;renderRelContent()" style="flex:1;max-width:220px;">'+monthSel+'</select>'+
      '<button class="dn" onclick="relShiftMonth(1)" type="button">›</button>'+
    '</div>'+
    '<div class="rel-subtabs" id="rel-stabs">'+
      '<button class="rel-stab'+(S.relTab==='analise'?' on':'')+'" data-st="analise" onclick="switchRelTab(\'analise\')" type="button">'+ic('chart',15)+' Análise</button>'+
      '<button class="rel-stab'+(S.relTab==='dados'?' on':'')+'" data-st="dados" onclick="switchRelTab(\'dados\')" type="button">'+ic('edit',15)+' Dados</button>'+
    '</div>'+
    '<div id="rel-body"><div class="mini-load"><div class="spinner"></div></div></div>';

  renderRelContent();
}

function relShiftMonth(dir){
  const [y,m]=S.relMonth.split('-').map(Number);
  const d=new Date(y,m-1+dir,1);
  S.relMonth=d.getFullYear()+'-'+pad(d.getMonth()+1);
  renderRelatorios();
}

function switchRelTab(tab){
  S.relTab=tab;
  document.querySelectorAll('#rel-stabs .rel-stab').forEach(b=>b.classList.toggle('on',b.dataset.st===tab));
  renderRelContent();
}

async function renderRelContent(){
  const rb=$i('rel-body'); if(!rb) return;
  rb.innerHTML=skel(3,'sk-card');

  // Month boundaries
  const [y,m]=S.relMonth.split('-').map(Number);
  const mStart=S.relMonth+'-01';
  const mEnd=new Date(y,m,0); // last day of month
  const mEndStr=y+'-'+pad(m)+'-'+pad(mEnd.getDate());

  // Previous month
  const pd=new Date(y,m-2,1);
  const prevMonth=pd.getFullYear()+'-'+pad(pd.getMonth()+1);
  const prevStart=prevMonth+'-01';
  const pEnd=new Date(pd.getFullYear(),pd.getMonth()+1,0);
  const prevEnd=pd.getFullYear()+'-'+pad(pd.getMonth()+1)+'-'+pad(pEnd.getDate());

  /* O mes corrente esta pela metade: comparar agosto ate o dia 21
     com julho inteiro sempre acusaria queda. Entao o mes anterior
     tambem e cortado no mesmo dia. */
  const hoje=today();
  const isCurrent=(S.relMonth===hoje.slice(0,7));
  let cutDate=mEndStr, cutDay=mEnd.getDate(), prevCut=prevEnd;
  if(isCurrent){
    cutDate=hoje;
    cutDay=Number(hoje.slice(8,10));
    prevCut=pd.getFullYear()+'-'+pad(pd.getMonth()+1)+'-'+pad(Math.min(cutDay,pEnd.getDate()));
  }
  const ctx={isCurrent:isCurrent,cutDate:cutDate,cutDay:cutDay,prevCut:prevCut};

  try{
    const [curAll,prevAll,curSales,prevSales]=await Promise.all([
      dbGet('appointments',{'shop_id':'eq.'+S.shop.id,'and':'(date.gte.'+mStart+',date.lte.'+mEndStr+')','status':'neq.cancelled','order':'date','select':'date,time,price,service_name,phone,name,attendance'},tok()),
      dbGet('appointments',{'shop_id':'eq.'+S.shop.id,'and':'(date.gte.'+prevStart+',date.lte.'+prevCut+')','status':'neq.cancelled','order':'date','select':'date,price,service_name,phone,attendance'},tok()),
      dbGet('product_sales',{'shop_id':'eq.'+S.shop.id,'and':'(sold_date.gte.'+mStart+',sold_date.lte.'+mEndStr+')','cancelled_at':'is.null','order':'sold_at','select':'*'},tok()).catch(()=>[]),
      dbGet('product_sales',{'shop_id':'eq.'+S.shop.id,'and':'(sold_date.gte.'+prevStart+',sold_date.lte.'+prevCut+')','cancelled_at':'is.null','select':'total,qty'},tok()).catch(()=>[]),
    ]);
    /* O recorte agora e feito no banco; o filtro abaixo so protege
       contra alguma linha fora de faixa. */
    const cur=(curAll||[]).filter(a=>a.date>=mStart&&a.date<=mEndStr);
    const prev=(prevAll||[]).filter(a=>a.date>=prevStart&&a.date<=prevCut);

    if(S.relTab==='analise') rb.innerHTML=buildAnalise(cur||[],prev||[],y,m,mStart,mEndStr,curSales||[],prevSales||[],ctx);
    else if(S.relTab==='dados') rb.innerHTML=buildDados(cur||[],y,m,curSales||[]);
  }catch(e){
    rb.innerHTML='<div class="empty">'+ic('alert',15)+' '+sanitize(e.message)+'</div>';
  }
}

function buildAnalise(cur,prev,year,month,mStart,mEnd,sales,prevSales,ctx){
  const months_pt=['Janeiro','Fevereiro','Março','Abril','Maio','Junho','Julho','Agosto','Setembro','Outubro','Novembro','Dezembro'];

  ctx=ctx||{};
  /* No mes corrente, o que ja esta marcado para depois de hoje sai
     das metricas e vira uma previsao a parte. */
  const futuros = ctx.isCurrent ? cur.filter(a=>a.date>ctx.cutDate) : [];
  if(ctx.isCurrent) cur = cur.filter(a=>a.date<=ctx.cutDate);
  const futRev = futuros.reduce((s,a)=>s+Number(a.price),0);
  const cmpLbl = ctx.isCurrent ? 'vs mesmo período' : 'vs mês ant.';
  const antLbl = ctx.isCurrent ? 'Mesmo período: ' : 'Anterior: ';
  const refTxt = ctx.isCurrent ? 'que o mesmo período do mês passado' : 'que o mês anterior';

  /* ── Métricas base ── */
  const total   = cur.length;
  const prevTotal = prev.length;
  const veioR = a=>a.attendance!=='no_show';
  const revenue = cur.filter(veioR).reduce((s,a)=>s+Number(a.price),0);
  const prevRev = prev.filter(veioR).reduce((s,a)=>s+Number(a.price),0);
  const faltasCur = cur.filter(a=>a.attendance==='no_show');
  const perdaCur = faltasCur.reduce((s,a)=>s+Number(a.price),0);
  const faltaPct = total>0 ? Math.round(faltasCur.length/total*100) : 0;
  const ticket  = total>0 ? revenue/total : 0;
  const prevTicket = prevTotal>0 ? prevRev/prevTotal : 0;

  /* ── Produtos ──
     Somam no faturamento, mas ficam de fora do ticket medio
     para nao distorcer a leitura do servico em si. */
  sales=sales||[]; prevSales=prevSales||[];
  const prodRev = sales.reduce((s,v)=>s+Number(v.total||0),0);
  const prodQty = sales.reduce((s,v)=>s+Number(v.qty||0),0);
  const prevProdRev = prevSales.reduce((s,v)=>s+Number(v.total||0),0);
  const revTot = revenue + prodRev;
  const prevRevTot = prevRev + prevProdRev;
  const prodMap={};
  sales.forEach(v=>{ const k=v.product_name||'—'; if(!prodMap[k]) prodMap[k]={qty:0,rev:0}; prodMap[k].qty+=Number(v.qty||0); prodMap[k].rev+=Number(v.total||0); });
  const topProd = Object.entries(prodMap).sort((a,b)=>b[1].rev-a[1].rev)[0];

  /* ── Clientes únicos ── */
  const uClients = new Set(cur.map(a=>a.phone)).size;
  const prevUClients = new Set(prev.map(a=>a.phone)).size;

  /* ── Taxa de retorno ── */
  const prevPhones = new Set(prev.map(a=>a.phone));
  const returning = cur.filter(a=>prevPhones.has(a.phone)).length;
  const returnRate = total>0 ? Math.round(returning/total*100) : 0;

  /* ── Horário de pico ── */
  const byHour={};
  cur.forEach(a=>{
    if(!a.time) return;
    const h=a.time.split(':')[0]+'h';
    byHour[h]=(byHour[h]||0)+1;
  });
  const peakHour = Object.entries(byHour).sort((a,b)=>b[1]-a[1])[0];

  /* ── Dia da semana mais movimentado ── */
  const byDow={0:0,1:0,2:0,3:0,4:0,5:0,6:0};
  const dowNames=['Dom','Seg','Ter','Qua','Qui','Sex','Sáb'];
  cur.forEach(a=>{
    if(!a.date) return;
    const dw=new Date(a.date+'T00:00:00').getDay();
    byDow[dw]++;
  });
  const peakDow = Object.entries(byDow).sort((a,b)=>b[1]-a[1])[0];

  /* ── Serviço mais lucrativo ── */
  const svcRev={};
  cur.forEach(a=>{ svcRev[a.service_name]=(svcRev[a.service_name]||0)+Number(a.price); });
  const topSvc = Object.entries(svcRev).sort((a,b)=>b[1]-a[1])[0];

  /* ── Dias sem agendamento ── */
  const daysInMonth=new Date(year,month,0).getDate();
  const daysWithAppt=new Set(cur.map(a=>a.date)).size;
  const daysRef=ctx.isCurrent?ctx.cutDay:daysInMonth;
  const emptyDays=daysRef-daysWithAppt;

  /* ── Helpers ── */
  function delta(cur,prev,isPrice){
    if(!prev) return '';
    const pct=Math.round((cur-prev)/prev*100);
    const sign=pct>=0?'+':'';
    const color=pct>=0?'var(--green)':'var(--red)';
    const arrow=pct>=0?ic('up',12):ic('down',12);
    return '<span style="font-size:11px;color:'+color+';font-weight:700;margin-left:6px;">'+arrow+' '+sign+pct+'% '+cmpLbl+'</span>';
  }
  function card(icon,label,value,sub,trend,highlight){
    return '<div style="background:var(--card'+(highlight?'2':'')+');border:1.5px solid '+(highlight?'rgba(var(--gold-rgb),.3)':'var(--line)')+';border-radius:12px;padding:16px 18px;display:flex;flex-direction:column;gap:4px;">'+
      '<div style="font-size:18px;margin-bottom:2px;">'+icon+'</div>'+
      '<div style="font-size:22px;font-weight:800;color:var(--text);line-height:1.1;">'+value+'</div>'+
      (trend||'')+
      '<div style="font-size:12px;font-weight:600;color:var(--muted);margin-top:2px;">'+label+'</div>'+
      (sub?'<div style="font-size:11px;color:var(--subtle);margin-top:4px;">'+sub+'</div>':'')+
    '</div>';
  }
  function insight(icon,text,color){
    color=color||'var(--gold)';
    return '<div style="display:flex;align-items:flex-start;gap:12px;background:var(--card);border:1.5px solid var(--line);border-radius:12px;padding:14px 16px;">'+
      '<span style="font-size:22px;flex-shrink:0;">'+icon+'</span>'+
      '<span style="font-size:13px;color:var(--text);line-height:1.5;">'+text+'</span>'+
    '</div>';
  }

  /* ── Tendência ── */
  let trendText, trendIcon;
  if(!prevTotal){ trendText='Primeiro mês com dados — sem comparativo disponível.'; trendIcon=ic('flat',16); }
  else if(total>prevTotal){ trendText='<b>Crescimento de '+(total-prevTotal)+' agendamento'+(total-prevTotal>1?'s':'')+' a mais</b> '+refTxt+' ('+prevTotal+' → '+total+'). Tendência positiva!'; trendIcon=ic('up',16); }
  else if(total<prevTotal){ trendText='<b>'+(prevTotal-total)+' agendamento'+(prevTotal-total>1?'s':'')+' a menos</b> '+refTxt+' ('+prevTotal+' → '+total+'). Fique de olho.'; trendIcon=ic('down',16); }
  else { trendText='Volume igual '+refTxt+' ('+total+' agendamentos). Estável.'; trendIcon=ic('flat',16); }

  const html=
    '<h3 style="font-family:var(--font-display);font-size:17px;color:var(--gold);margin-bottom:16px;">'+months_pt[month-1]+' '+year+(ctx.isCurrent?' <span style="font-family:var(--font-body);font-size:12px;color:var(--muted);font-weight:600;letter-spacing:0;">&middot; até o dia '+ctx.cutDay+'</span>':'')+'</h3>'+

    /* Cards principais */
    '<div class="kpi-grid kpi-6" style="display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-bottom:16px;">'+
      card(ic('chart',16),'Agendamentos',total,prevTotal?antLbl+prevTotal:null,delta(total,prevTotal))+
      card(ic('money',16),'Faturamento',fPrice(revTot),prodRev?'Serviços '+fPrice(revenue)+' &middot; Produtos '+fPrice(prodRev):(prevRevTot?antLbl+fPrice(prevRevTot):null),delta(revTot,prevRevTot),true)+
      card(ic('ticket',16),'Ticket médio',fPrice(ticket),prevTicket?antLbl+fPrice(prevTicket):null,delta(ticket,prevTicket))+
      card(ic('users',16),'Clientes únicos',uClients,prevUClients?antLbl+prevUClients:null,delta(uClients,prevUClients))+
      card(ic('userx',16),'Faltas',faltasCur.length+(total?' ('+faltaPct+'%)':''),perdaCur?fPrice(perdaCur)+' não faturados':'Nenhuma falta registrada',null)+
      card(ic('box',16),'Produtos',fPrice(prodRev),prodQty?prodQty+(prodQty>1?' itens vendidos':' item vendido'):'Nenhuma venda no mês',delta(prodRev,prevProdRev))+
    '</div>'+

    /* Insights */
    '<div class="ins-grid" style="display:flex;flex-direction:column;gap:8px;">'+
      (ctx.isCurrent?insight(ic('clock',16),'Mês em andamento: os números vão até <b>o dia '+ctx.cutDay+'</b> e a comparação usa <b>1 a '+ctx.cutDay+'</b> do mês passado.','var(--muted)'):'')+
      insight(trendIcon,trendText)+
      (futuros.length?insight(ic('calendar',16),'<b>'+futuros.length+'</b> agendamento'+(futuros.length>1?'s':'')+' já marcado'+(futuros.length>1?'s':'')+' para o resto do mês, somando <b>'+fPrice(futRev)+'</b> a receber.'):'')+
      (faltasCur.length ? insight(ic('userx',16),'<b>'+faltasCur.length+'</b> cliente'+(faltasCur.length>1?'s':'')+' não apareceu no mês ('+faltaPct+'% dos horários), deixando <b>'+fPrice(perdaCur)+'</b> na mesa. Lembretes na véspera costumam derrubar esse número.','var(--red)') : '')+
      (peakHour ? insight(ic('clock',16),'Horário de pico: <b>'+peakHour[0]+'</b> com <b>'+peakHour[1]+'</b> agendamento'+(peakHour[1]>1?'s':'')+' — considere reservar esse bloco.') : '')+
      (peakDow&&peakDow[1]>0 ? insight(ic('calendar',16),'Dia mais movimentado: <b>'+dowNames[peakDow[0]]+'</b> com <b>'+peakDow[1]+'</b> agendamento'+(peakDow[1]>1?'s':'')+'.') : '')+
      (topProd ? insight(ic('box',16),'Produto mais vendido: <b>'+sanitize(topProd[0])+'</b> — <b>'+topProd[1].qty+'</b> un. no mês, <b>'+fPrice(topProd[1].rev)+'</b> em vendas.') : '')+
      (topSvc ? insight(ic('scissors',16),'Serviço mais lucrativo: <b>'+sanitize(topSvc[0])+'</b> — faturou <b>'+fPrice(topSvc[1])+'</b> no mês.') : '')+
      (returnRate>0 ? insight(ic('refresh',16),'<b>'+returnRate+'%</b> dos clientes deste mês já vieram no mês anterior — boa taxa de fidelização!') : insight(ic('refresh',16),'Nenhum cliente recorrente do mês anterior — foque em fidelização.'))+
      (emptyDays>0 ? insight(ic('alert',16),'<b>'+emptyDays+' dia'+(emptyDays>1?'s':'')+' sem agendamento</b> neste mês — considere promoções para dias vazios.','var(--red)') : insight(ic('star',16),'Nenhum dia completamente vazio este mês. Excelente consistência!'))+
    '</div>';

  return html;
}
function buildDados(cur, year, month, sales){
  const months_pt=[
    'Janeiro','Fevereiro','Março','Abril','Maio','Junho',
    'Julho','Agosto','Setembro','Outubro','Novembro','Dezembro'
  ];
  sales=sales||[];
  if(!cur.length && !sales.length){
    return '<div class="empty" style="padding:28px 0;">Nenhum movimento em '+months_pt[month-1]+' '+year+'.</div>';
  }

  /* totais */
  const total   = cur.length;
  const revenue = cur.reduce((s,a)=>s+Number(a.price),0);
  const ticket  = fPrice(total?revenue/total:0);
  const uC      = new Set(cur.map(a=>a.phone)).size;

  /* produtos */
  const prodRev = sales.reduce((s,v)=>s+Number(v.total||0),0);
  const prodMap={};
  sales.forEach(v=>{ const k=v.product_name||'—'; if(!prodMap[k]) prodMap[k]={qty:0,rev:0}; prodMap[k].qty+=Number(v.qty||0); prodMap[k].rev+=Number(v.total||0); });
  const prodRows=Object.entries(prodMap).sort((a,b)=>b[1].rev-a[1].rev).map(([name,d])=>
    '<tr>'+
      '<td style="padding:9px 10px;font-size:13px;color:var(--text);">'+sanitize(name)+'</td>'+
      '<td style="padding:9px 10px;font-size:13px;text-align:center;color:var(--text);font-weight:700;">'+d.qty+'</td>'+
      '<td style="padding:9px 10px;font-size:13px;text-align:right;color:var(--gold);font-weight:700;">'+fPrice(d.rev)+'</td>'+
    '</tr>').join('');

  /* por serviço */
  const svcMap={};
  cur.forEach(a=>{
    if(!svcMap[a.service_name]) svcMap[a.service_name]={count:0,rev:0};
    svcMap[a.service_name].count++;
    svcMap[a.service_name].rev+=Number(a.price);
  });
  const svcRows=Object.entries(svcMap)
    .sort((a,b)=>b[1].count-a[1].count)
    .map(([name,d])=>
      '<tr>'+
        '<td style="padding:9px 10px;font-size:13px;color:var(--text);">'+sanitize(name)+'</td>'+
        '<td style="padding:9px 10px;font-size:13px;text-align:center;color:var(--text);font-weight:700;">'+d.count+'</td>'+
        '<td style="padding:9px 10px;font-size:13px;text-align:right;color:var(--gold);font-weight:700;">'+fPrice(d.rev)+'</td>'+
      '</tr>'
    ).join('');

  /* lista completa ordenada por data+hora */
  const sorted=[...cur].sort((a,b)=>a.date===b.date?a.time.localeCompare(b.time):a.date.localeCompare(b.date));
  let lastDate='';
  const rows=sorted.map(a=>{
    let dateHeader='';
    if(a.date!==lastDate){
      lastDate=a.date;
      dateHeader='<tr><td colspan="4" style="padding:12px 10px 4px;font-size:11px;font-weight:700;letter-spacing:.6px;text-transform:uppercase;color:var(--gold);border-top:1.5px solid var(--line);">'+fDate(a.date)+'</td></tr>';
    }
    return dateHeader+
      '<tr style="border-bottom:1px solid var(--line);">'+
        '<td style="padding:8px 10px;font-size:13px;color:var(--gold);font-weight:700;white-space:nowrap;">'+sanitize(a.time||'--')+'</td>'+
        '<td style="padding:8px 10px;font-size:13px;color:var(--text);">'+sanitize(a.name||'--')+'</td>'+
        '<td style="padding:8px 10px;font-size:12px;color:var(--muted);">'+sanitize(a.service_name||'--')+'</td>'+
        '<td style="padding:8px 10px;font-size:13px;text-align:right;color:var(--gold);font-weight:700;white-space:nowrap;">'+fPrice(a.price)+'</td>'+
      '</tr>';
  }).join('');

  const thStyle='padding:8px 10px;font-size:10px;font-weight:700;letter-spacing:.6px;text-transform:uppercase;color:var(--muted);text-align:';

  return (
    /* resumo rápido */
    '<div style="display:grid;grid-template-columns:repeat(4,1fr);gap:8px;margin-bottom:20px;">'+
      ['<div><div style="font-size:18px;font-weight:800;color:var(--text);">'+total+'</div><div style="font-size:11px;color:var(--muted);margin-top:2px;">agendamentos</div></div>',
       '<div><div style="font-size:15px;font-weight:800;color:var(--gold);">'+fPrice(revenue+prodRev)+'</div><div style="font-size:11px;color:var(--muted);margin-top:2px;">faturamento</div></div>',
       '<div><div style="font-size:15px;font-weight:800;color:var(--text);">'+ticket+'</div><div style="font-size:11px;color:var(--muted);margin-top:2px;">ticket médio</div></div>',
       '<div><div style="font-size:18px;font-weight:800;color:var(--text);">'+uC+'</div><div style="font-size:11px;color:var(--muted);margin-top:2px;">clientes</div></div>']
      .map(v=>'<div style="background:var(--card);border:1.5px solid var(--line);border-radius:10px;padding:12px 14px;">'+v+'</div>').join('')+
    '</div>'+

    /* por serviço */
    '<div style="font-size:13px;font-weight:700;color:var(--muted);margin-bottom:8px;letter-spacing:.4px;text-transform:uppercase;">Por serviço</div>'+
    '<div style="overflow-x:auto;margin-bottom:20px;">'+
      '<table style="width:100%;border-collapse:collapse;background:var(--card);border:1.5px solid var(--line);border-radius:10px;overflow:hidden;">'+
        '<thead><tr style="border-bottom:1.5px solid var(--line);">'+
          '<th style="'+thStyle+'left;">Serviço</th>'+
          '<th style="'+thStyle+'center;">Qtd</th>'+
          '<th style="'+thStyle+'right;">Faturado</th>'+
        '</tr></thead>'+
        '<tbody>'+svcRows+'</tbody>'+
      '</table>'+
    '</div>'+

    /* por produto */
    (prodRows?
      '<div style="font-size:13px;font-weight:700;color:var(--muted);margin-bottom:8px;letter-spacing:.4px;text-transform:uppercase;">Por produto</div>'+
      '<div style="overflow-x:auto;margin-bottom:20px;">'+
        '<table style="width:100%;border-collapse:collapse;background:var(--card);border:1.5px solid var(--line);border-radius:10px;overflow:hidden;">'+
          '<thead><tr style="border-bottom:1.5px solid var(--line);">'+
            '<th style="'+thStyle+'left;">Produto</th>'+
            '<th style="'+thStyle+'center;">Qtd</th>'+
            '<th style="'+thStyle+'right;">Faturado</th>'+
          '</tr></thead>'+
          '<tbody>'+prodRows+'</tbody>'+
        '</table>'+
      '</div>'
    :'')+

    /* lista completa */
    '<div style="font-size:13px;font-weight:700;color:var(--muted);margin-bottom:8px;letter-spacing:.4px;text-transform:uppercase;">Todos os agendamentos</div>'+
    '<div style="overflow-x:auto;">'+
      '<table style="width:100%;border-collapse:collapse;background:var(--card);border:1.5px solid var(--line);border-radius:10px;overflow:hidden;">'+
        '<thead><tr style="border-bottom:1.5px solid var(--line);">'+
          '<th style="'+thStyle+'left;">Hora</th>'+
          '<th style="'+thStyle+'left;">Cliente</th>'+
          '<th style="'+thStyle+'left;">Serviço</th>'+
          '<th style="'+thStyle+'right;">Valor</th>'+
        '</tr></thead>'+
        '<tbody>'+rows+'</tbody>'+
      '</table>'+
    '</div>'
  );
}

function renderConfig(){
  const b=$i('admin-body'); if(!b) return;
  b.innerHTML=compartilharCardHTML()
    +'<div class="card" style="margin-bottom:14px;"><p style="font-weight:700;margin-bottom:14px;font-size:14px;">'+ic('scissors',15)+' Informações da barbearia</p>'
    +'<div class="fld"><label>Nome da barbearia</label><input id="cn" type="text" value="'+sanitize(S.shop.name||'')+'"></div>'
    +'<div class="two-col"><div class="fld"><label>Nome do barbeiro</label><input id="cbn" type="text" value="'+sanitize(S.shop.barber_name||'')+'"></div><div class="fld"><label>WhatsApp</label><input id="cwa" type="tel" value="'+sanitize(S.shop.whatsapp||'')+'"></div></div>'
    +'<div class="two-col"><div class="fld"><label>Instagram</label><input id="cinsta" type="text" value="'+sanitize(S.shop.instagram||'')+'" placeholder="@suabarbearia"></div><div class="fld"><label>Endereço</label><input id="caddr" type="text" value="'+sanitize(S.shop.address||'')+'" placeholder="Rua, número - Bairro"></div></div>'
    +'<p id="cfg-err" class="ferr" style="min-height:18px;"></p>'
    +'<button class="btn btn-p" id="cfg-btn" onclick="saveConfig()" type="button">Salvar informações</button></div>'
    +vitrineCardHTML()
    +fidelidadeCardHTML()
    +geoCardHTML()
    +avisosCardHTML()
    +'<div class="card" style="margin-bottom:14px;"><p style="font-weight:700;margin-bottom:6px;font-size:14px;">'+ic('clock',15)+' Prazo de cancelamento</p>'
    +'<p style="font-size:13px;color:var(--muted);margin-bottom:12px;">Antecedência mínima que o cliente precisa ter para cancelar o próprio agendamento.</p>'
    +'<div class="fld" style="margin-bottom:0;"><label>Horas mínimas antes do horário</label>'
    +'<input id="ccancel" type="number" min="0" max="72" step="1" value="'+(S.shop.cancel_hours!=null?S.shop.cancel_hours:2)+'" placeholder="Ex: 2">'
    +'<p class="fhint">Ex: 2 = cliente pode cancelar até 2h antes. Coloque 0 para cancelamento livre.</p></div></div>'
    +'<button class="btn btn-g btn-block" onclick="db.auth.signOut()" type="button">Sair da conta</button>';
}
function copyLink(link){ navigator.clipboard.writeText(link).then(()=>toastOk('Link copiado!')).catch(()=>{ try{prompt('Copie:',link);}catch(e){} }); }
async function saveConfig(){
  if(opGuard()) return;
  const name=($i('cn').value||'').trim(), err=$i('cfg-err'), btn=$i('cfg-btn');
  err.textContent='';
  if(name.length<2){err.textContent='Nome da barbearia muito curto.';return;}
  btn.disabled=true; btn.textContent='Salvando…';
  try{
    const cancelHoursVal=parseInt($i('ccancel')?.value)||0;
    const upd={name,barber_name:$i('cbn').value.trim()||null,whatsapp:$i('cwa').value.trim()||null,instagram:$i('cinsta').value.trim()||null,address:$i('caddr').value.trim()||null,cancel_hours:cancelHoursVal};
    await dbPatch('shops',{'id':'eq.'+S.shop.id},upd,tok());
    Object.assign(S.shop,upd);
    document.querySelector('.shop-tag').textContent=name;
    toastOk('Informações salvas!');
  }catch(e){ err.textContent='Erro: '+sanitize(e.message); }
  btn.disabled=false; btn.textContent='Salvar informações';
}

