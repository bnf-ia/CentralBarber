/* Painel do barbeiro: dashboard, agenda, modo operador, busca, clientes e serviços. */
/* ── ADMIN ── */
function showAdmin(){
  clearOverlays();
  document.getElementById('app').innerHTML=
    '<div class="admin-wrap">'
    +'<header class="admin-hdr">'
      +'<div style="display:flex;align-items:center;gap:0;">'
        +'<img src="'+LOGO_B64+'" style="width:32px;height:32px;object-fit:contain;flex-shrink:0;" alt="CB"><span class="admin-logo" style="margin-left:8px;">CENTRAL <em>BARBER</em></span>'
        +'<span class="shop-tag">'+sanitize(S.shop.name)+'</span>'
      +'</div>'
      +(S.isAdmin?'<button class="icon-btn" title="Trocar de barbearia" onclick="showOpPicker()" type="button" style="margin-right:6px;">'+ic('refresh',16)+'</button>':'')
      +'<button class="icon-btn" title="Sair" onclick="db.auth.signOut()" type="button"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/></svg></button>'
    +'</header>'
    +'<div class="admin-main">'
    +'<nav class="admin-nav">'
      +'<button class="nav-tab on" data-tab="agenda" onclick="switchTab(\'agenda\')" type="button"><span class="ni"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg></span>Agenda</button>'
      +'<button class="nav-tab" data-tab="dashboard" onclick="switchTab(\'dashboard\')" type="button"><span class="ni"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/><rect x="14" y="14" width="7" height="7"/></svg></span>Resumo</button>'
      +'<button class="nav-tab" data-tab="clients" onclick="switchTab(\'clients\')" type="button"><span class="ni"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg></span>Clientes</button>'
      +'<button class="nav-tab" data-tab="products" onclick="switchTab(\'products\')" type="button"><span class="ni"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M21 8.4 12 3.3 3 8.4v7.2l9 5.1 9-5.1z"/><path d="M3 8.4l9 5.1 9-5.1M12 13.5V20.7"/></svg></span>Vendas</button>'
      +'<button class="nav-tab" data-tab="mais" onclick="abrirMais()" type="button"><span class="ni"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="5" cy="12" r="1.6"/><circle cx="12" cy="12" r="1.6"/><circle cx="19" cy="12" r="1.6"/></svg></span>Mais</button>'
    +'</nav>'
    +'<div class="admin-col">'
      +(S.opMode?'<div class="op-bar">'+ic('lock',14)+'<span>Modo operador &middot; <b>'+sanitize(S.shop.name)+'</b> &middot; somente leitura</span><button type="button" onclick="opExit()">sair</button></div>':'')
      +'<div class="gs-hold"><div class="gs-wrap">'+ic('search',17)+'<input type="text" id="gsq" placeholder="Buscar por senha, nome ou telefone" autocomplete="off" oninput="gsInput()"><div id="gsr"></div></div></div>'
      +'<div id="plano-bar"></div><div id="aviso-bar"></div>'
      +'<div class="admin-body" id="admin-body"></div>'
      +(S.opMode?'':'<button class="fab" id="fab-encaixe" type="button" onclick="openAddApptModal(S.aDate)">'+ic('plus',20)+'<span>Encaixe</span></button>')
    +'</div>'
    +'</div>'
    +'</div>';
  switchTab('agenda');
  atualizarAvisos();
  mostrarNovidades();
  registrarAcessoPainel();
  carregarPlano();
  iniciarAoVivo();
}
function switchTab(tab){
  S.tab=tab;
  const grupo=MAIS_ITENS.some(m=>m.tab===tab)?'mais':tab;
  document.querySelectorAll('.nav-tab').forEach(t=>t.classList.toggle('on',t.dataset.tab===grupo));
  const fab=$i('fab-encaixe'); if(fab) fab.classList.toggle('show',tab==='agenda');
  renderTab();
}
function renderTab(){
  closeModal();
  const gq=$i('gsq');
  if(gq){
    gq.placeholder = S.tab==='clients' ? 'Filtrar clientes por nome ou telefone' : 'Buscar por senha, nome ou telefone';
    gq.value=''; const gr=$i('gsr'); if(gr) gr.innerHTML='';
  }
  if(S.tab==='dashboard') renderDashboard();
  else if(S.tab==='agenda') renderAgenda();
  else if(S.tab==='clients') renderClients();
  else if(S.tab==='services') renderServices();
  else if(S.tab==='products') renderProducts();
  else if(S.tab==='avail') renderAvail();
  else if(S.tab==='relatorios') renderRelatorios();
  else if(S.tab==='avaliacoes') renderAvaliacoesPainel();
  else if(S.tab==='plano') renderPlano();
  else renderConfig();
}

async function renderDashboard(){
  const b=$i('admin-body'); if(!b) return;
  b.innerHTML='<div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;">'+skel(4,'sk-card')+'</div>';
  try{
    const tod=today(), ms=tod.slice(0,7)+'-01';
    /* Sem teto, o faturamento do mes engolia agendamentos de meses seguintes. */
    const _me=new Date(Number(tod.slice(0,4)),Number(tod.slice(5,7)),0);
    const msEnd=tod.slice(0,7)+'-'+pad(_me.getDate());
    const _we=new Date(); _we.setDate(_we.getDate()+6);
    const weekEnd=_we.getFullYear()+'-'+pad(_we.getMonth()+1)+'-'+pad(_we.getDate());
    const d14=new Date(); d14.setDate(d14.getDate()-13);
    const d14s=d14.getFullYear()+'-'+pad(d14.getMonth()+1)+'-'+pad(d14.getDate());
    const [todAppts,monAppts,chartAppts,scheds,monSales]=await Promise.all([
      fetch(SUPABASE_URL+'/rest/v1/appointments?shop_id=eq.'+S.shop.id+'&date=gte.'+tod+'&date=lte.'+weekEnd+'&status=neq.cancelled&order=date,time&select=id,price,name,phone,service_name,time,date,duration,attendance',{headers:{'apikey':REST_KEY,'Authorization':'Bearer '+tok()}}).then(r=>r.json()),
      dbGet('appointments',{'shop_id':'eq.'+S.shop.id,'and':'(date.gte.'+ms+',date.lte.'+msEnd+')','status':'neq.cancelled','select':'price,name,phone,service_name,date,attendance'},tok()),
      dbGet('appointments',{'shop_id':'eq.'+S.shop.id,'date':'gte.'+d14s,'status':'neq.cancelled','select':'date'},tok()),
      (S.schedules&&S.schedules.length)?Promise.resolve(S.schedules):dbGet('schedules',{'shop_id':'eq.'+S.shop.id,'select':'*'},tok()),
      dbGet('product_sales',{'shop_id':'eq.'+S.shop.id,'sold_date':'gte.'+ms,'cancelled_at':'is.null','select':'total,qty,sold_date'},tok()).catch(()=>[]),
    ]);
    S.schedules=scheds||S.schedules||[];
    if(!b.isConnected) return;
    /* Venda de produto entra no faturamento, mas nao ocupa horario. */
    const vendasMes=Array.isArray(monSales)?monSales:[];
    const prodMonth=vendasMes.reduce((s,v)=>s+Number(v.total||0),0);
    const prodToday=vendasMes.filter(v=>v.sold_date===tod).reduce((s,v)=>s+Number(v.total||0),0);
    /* Quem faltou ocupou o horario mas nao gerou receita. */
    const veio=a=>a.attendance!=='no_show';
    const todAppsList=Array.isArray(todAppts)?todAppts:[];
    const todC=todAppsList.length, todR=todAppsList.filter(veio).reduce((s,a)=>s+Number(a.price),0);
    const monC=monAppts?.length||0, monR=(monAppts||[]).filter(veio).reduce((s,a)=>s+Number(a.price),0);
    const monFaltas=(monAppts||[]).filter(a=>a.attendance==='no_show');
    const monPerda=monFaltas.reduce((s,a)=>s+Number(a.price),0);
    const uC=new Set((monAppts||[]).map(a=>a.phone)).size;
    const svcMap={}; (monAppts||[]).forEach(a=>{svcMap[a.service_name]=(svcMap[a.service_name]||0)+1;});
    const ranking=Object.entries(svcMap).sort((a,b)=>b[1]-a[1]).slice(0,5);
    const maxR=ranking[0]?.[1]||1;
    /* Ocupação: minutos agendados sobre a capacidade real da semana */
    let capW=0, usedW=0;
    const closedList=(S.shop.closed_days||'').split(',').filter(Boolean).map(Number);
    for(let i=0;i<7;i++){
      const dd=new Date(); dd.setDate(dd.getDate()+i);
      const ds=dd.getFullYear()+'-'+pad(dd.getMonth()+1)+'-'+pad(dd.getDate());
      const dw=dd.getDay();
      const sc=(S.schedules||[]).find(x=>x.day_of_week===dw);
      const aberto=sc?sc.is_open:!closedList.includes(dw);
      if(!aberto) continue;
      const o=toMin((sc&&sc.open_time)||S.shop.open_time||'09:00');
      const c=toMin((sc&&sc.close_time)||S.shop.close_time||'19:00');
      const l1=toMin((sc&&sc.lunch_start)||S.shop.lunch_start||'12:00');
      const l2=toMin((sc&&sc.lunch_end)||S.shop.lunch_end||'13:30');
      capW+=Math.max(0,(c-o)-Math.max(0,l2-l1));
      usedW+=(Array.isArray(todAppts)?todAppts:[]).filter(a=>a.date===ds).reduce((n,a)=>n+(a.duration||30),0);
    }
    const occW=capW?Math.min(100,Math.round(usedW/capW*100)):0;
    const days=[]; for(let i=13;i>=0;i--){const d=new Date();d.setDate(d.getDate()-i);days.push(d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate()));}
    const byDay={}; (chartAppts||[]).forEach(a=>{byDay[a.date]=(byDay[a.date]||0)+1;});
    // Lista de agendamentos da semana agrupados por dia
    const weekAppts=Array.isArray(todAppts)?todAppts:[];
    let weekList='';
    if(!weekAppts.length){
      weekList='<div class="empty" style="padding:20px;">Nenhum agendamento nos próximos 7 dias.</div>';
    } else {
      const byDate={};
      weekAppts.forEach(a=>{if(!byDate[a.date])byDate[a.date]=[];byDate[a.date].push(a);});
      Object.keys(byDate).sort().forEach(date=>{
        const isToday=(date===tod);
        if(isToday){
          weekList+='<div style="display:flex;align-items:center;gap:8px;margin:14px 0 8px;">'
            +'<span style="font-size:12px;font-weight:700;letter-spacing:.5px;text-transform:uppercase;color:var(--gold);">'+fDate(date)+'</span>'
            +'<span style="background:var(--gold);color:var(--on-gold);font-size:10px;font-weight:700;padding:2px 8px;border-radius:20px;">HOJE</span>'
            +'</div>';
        } else {
          weekList+='<div style="font-size:12px;font-weight:700;letter-spacing:.5px;text-transform:uppercase;color:var(--muted);margin:14px 0 8px;">'+fDate(date)+'</div>';
        }
        byDate[date].forEach(a=>{
          const brd=isToday?'background:rgba(var(--gold-rgb),.08);border-color:rgba(var(--gold-rgb),.4);':'';
          const tc=isToday?'color:var(--gold);font-weight:700;':'';
          weekList+='<div class="appt-row" style="'+brd+'">'
            +'<div class="appt-info"><div><span class="appt-time" style="'+tc+'">'+sanitize(a.time)+'</span> &middot; <b>'+sanitize(a.service_name)+'</b></div>'
            +'<div style="color:var(--muted);font-size:13px;">'+sanitize(a.name)+' &middot; '+fPrice(a.price)+'</div></div>'
            +(S.opMode?'':'<button class="btn btn-r btn-sm" onclick="dashCancelAppt(\''+a.id+'\')" type="button">Cancelar</button>')
            +'</div>';
        });
      });

    }
    b.innerHTML=
      '<div style="margin-bottom:22px;">'
      +'<div style="font-size:11px;font-weight:700;letter-spacing:1px;text-transform:uppercase;color:var(--muted);margin-bottom:4px;">Painel</div>'
      +'<div class="dash-titulo">'+sanitize(S.shop.name)+'</div>'
      +'<div style="font-size:12px;color:var(--muted);margin-top:2px;">'+fDate(tod)+'</div>'
      +'</div>'
      +'<div class="kpi-grid" style="display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-bottom:28px;">'
      +'<div style="background:var(--card);border:1.5px solid var(--line);border-radius:14px;padding:16px 18px;"><div style="color:var(--muted);margin-bottom:10px;"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg></div><div style="font-size:26px;font-weight:800;color:var(--text);line-height:1;letter-spacing:-1px;font-variant-numeric:tabular-nums;">'+todC+'</div><div style="font-size:12px;color:var(--muted);margin-top:6px;font-weight:600;">Hoje</div><div style="font-size:13px;color:var(--gold);font-weight:700;margin-top:3px;">'+fPrice(todR+prodToday)+'</div></div>'
      +'<div style="background:var(--card);border:1.5px solid var(--line);border-radius:14px;padding:16px 18px;"><div style="color:var(--muted);margin-bottom:10px;"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg></div><div style="font-size:26px;font-weight:800;color:var(--text);line-height:1;letter-spacing:-1px;font-variant-numeric:tabular-nums;">'+occW+'%</div><div style="font-size:12px;color:var(--muted);margin-top:6px;font-weight:600;">Ocupação 7 dias</div><div class="mono" style="font-size:11px;color:var(--subtle);margin-top:3px;">'+(usedW/60).toFixed(1)+'h de '+(capW/60).toFixed(1)+'h</div><div class="occ-bar" style="margin-top:8px;"><i style="width:'+occW+'%"></i></div></div>'
      +'<div style="background:var(--card);border:1.5px solid var(--bd);border-radius:14px;padding:16px 18px;"><div style="color:var(--muted);margin-bottom:10px;"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="12" y1="1" x2="12" y2="23"/><path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/></svg></div><div style="font-size:26px;font-weight:800;color:var(--gold);line-height:1;letter-spacing:-1px;font-variant-numeric:tabular-nums;">'+fPrice(monR+prodMonth)+'</div><div style="font-size:12px;color:var(--muted);margin-top:6px;font-weight:600;">Faturamento</div>'+(prodMonth?'<div style="font-size:11px;color:var(--subtle);margin-top:3px;">Serviços '+fPrice(monR)+' &middot; Produtos '+fPrice(prodMonth)+'</div>':'')
      +(monFaltas.length?'<div style="font-size:11px;color:var(--bad);margin-top:4px;font-weight:700;">'+monFaltas.length+' falta'+(monFaltas.length===1?'':'s')+' &middot; '+fPrice(monPerda)+' perdidos</div>':'')+'</div>'
      +'<div style="background:var(--card);border:1.5px solid var(--line);border-radius:14px;padding:16px 18px;"><div style="color:var(--muted);margin-bottom:10px;"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg></div><div style="font-size:26px;font-weight:800;color:var(--text);line-height:1;letter-spacing:-1px;font-variant-numeric:tabular-nums;">'+uC+'</div><div style="font-size:12px;color:var(--muted);margin-top:6px;font-weight:600;">Clientes únicos</div></div>'
      +'</div>'
      +'<div class="dash-cols"><div class="dash-col">'
      +'<div class="dash-sec">Próximos agendamentos</div>'
      +weekList
      +'</div><div class="dash-col">'
      +'<div class="dash-sec dash-sec-2">Últimos 14 dias</div>'
      +'<div class="chart-wrap">'+drawBarChart(days.map(d=>byDay[d]||0),days.map(d=>{const dt=new Date(d+'T00:00:00');return pad(dt.getDate())+'/'+pad(dt.getMonth()+1);}),days)+'</div>'
      +(ranking.length?'<div class="dash-sec" style="margin-top:28px;">Top serviços do mês</div><div>'+ranking.map(([name,count],i)=>'<div class="rank-item"><div class="rank-num">'+(i+1)+'º</div><div class="rank-info"><div class="rank-name">'+sanitize(name)+'</div><div class="rank-count">'+count+' agendamento'+(count>1?'s':'')+'</div></div><div class="rank-bar-wrap"><div class="rank-bar" style="width:'+Math.round(count/maxR*100)+'%"></div></div></div>').join('')+'</div>':'')
      +'</div></div>';
  }catch(e){
    const b2=$i('admin-body'); if(b2) b2.innerHTML='<div class="empty">'+ic('alert',15)+' Erro ao carregar dashboard: '+sanitize(e.message)+'<br><button class="btn btn-g" style="margin-top:12px;" onclick="renderDashboard()" type="button">Tentar novamente</button></div>';
  }
}

function dashCancelAppt(id){
  showModal('<h3>Cancelar agendamento?</h3><p class="modal-sub">O horário será liberado imediatamente.</p>'
    +'<div class="modal-footer"><button class="btn btn-g" onclick="closeModal()" type="button">Voltar</button>'
    +'<button class="btn btn-r" onclick="dashConfirmCancel(\''+id+'\')" type="button">Cancelar agendamento</button></div>');
}
async function dashConfirmCancel(id){
  if(opGuard()) return;
  closeModal();
  try{
    await dbPatch('appointments',{'id':'eq.'+id},{status:'cancelled',cancelled_at:new Date().toISOString()},tok());
    toastOk('Agendamento cancelado.'); renderDashboard();
    esperaAposCancelar(id);
  }catch(e){ toastErr('Erro: '+e.message); }
}

/* ── Gráfico de barras ─────────────────────────────────────────── */
function drawBarChart(data, labels, days){
  const n = data.length;
  const max = Math.max(...data, 1);
  const total = data.reduce((s,v)=>s+v,0);

  /* Altura útil das barras: sempre proporcional ao max real */
  const H = 130, PB = 28, PT = 14;
  const innerH = H - PT - PB;

  /* largura do viewBox: 100% responsivo via preserveAspectRatio */
  const VW = 560;
  const bGap = 3;
  const bw = Math.max(6, Math.floor((VW - bGap*(n-1)) / n));

  /* apenas linha de base */
  const baseline = '<line x1="0" y1="'+(H-PB)+'" x2="'+VW+'" y2="'+(H-PB)+'" style="stroke:var(--line)" stroke-width="1.5"/>';

  const bars = data.map((v,i)=>{
    const bh = Math.round((v/max)*innerH);
    const x  = i*(bw+bGap);
    const y  = PT + innerH - bh;
    /* mostrar label a cada 2 dias para não sufocar */
    const showLbl = (n<=7) || (i%2===0);
    const lbl = showLbl
      ? '<text x="'+(x+bw/2)+'" y="'+(H-PB+12)+'" text-anchor="middle" font-size="8.5" style="fill:var(--subtle)">'+labels[i]+'</text>'
      : '';
    const val = v>0
      ? '<text x="'+(x+bw/2)+'" y="'+(y-4)+'" text-anchor="middle" font-size="9" font-weight="700" style="fill:var(--gold)">'+v+'</text>'
      : '';
    const isTop = (v===max && max>0);
    const fill  = isTop ? 'var(--gold)' : v>0 ? 'rgba(var(--gold-rgb),.55)' : 'var(--card2)';
    const ds    = days ? days[i] : '';
    const oc    = "openChartDayModal('"+ds+"','"+labels[i]+"',"+v+")";
    return '<rect x="'+x+'" y="'+y+'" width="'+bw+'" height="'+Math.max(bh,2)+'" style="fill:'+fill+'" rx="3"/>'
          + lbl + val
          +'<rect x="'+x+'" y="'+PT+'" width="'+bw+'" height="'+innerH+'" fill="transparent" cursor="pointer" onclick="'+oc+'"/>';
  }).join('');

  const header = '<div style="display:flex;align-items:center;margin-bottom:10px;">'
    +'<span style="font-size:12px;color:var(--muted);font-weight:600;">Quantidade por dia</span>'
    +'<span style="margin-left:auto;font-size:12px;color:var(--muted);">Total&nbsp;<b style="color:var(--text);">'+total+'</b>'
    +(total>0?' &nbsp;·&nbsp; Média&nbsp;<b style="color:var(--gold);">'+(total/n).toFixed(1)+'/dia</b>':'')
    +'</span></div>';

  const svg = '<svg width="100%" viewBox="0 0 '+VW+' '+H+'" preserveAspectRatio="none" style="display:block;">'
    + baseline + bars
  +'</svg>';

  return header + svg;
}

async function openChartDayModal(dayStr, lbl, count){
  if(!dayStr) return;
  showModal(
    '<h3 style="margin-bottom:4px;">'+ic('calendar',17)+' '+sanitize(lbl)+'</h3>'
    +'<p class="modal-sub">'+fDate(dayStr)+'</p>'
    +'<div id="chart-day-body"><div class="mini-load"><div class="spinner"></div></div></div>'
    +'<div class="modal-footer"><button class="btn btn-g" onclick="closeModal()" type="button">Fechar</button>'
      +(count>0?'<button class="btn btn-p" onclick="S.aDate=\''+dayStr+'\';closeModal();switchTab(\'agenda\')" type="button">Ver agenda</button>':'')
    +'</div>'
  );
  if(!count){
    const b=$i('chart-day-body');
    if(b) b.innerHTML='<div class="empty">Nenhum agendamento neste dia.</div>';
    return;
  }
  try{
    const appts=await dbGet('appointments',{'shop_id':'eq.'+S.shop.id,'date':'eq.'+dayStr,'status':'neq.cancelled','order':'time','select':'time,service_name,name,price'},tok());
    const body=$i('chart-day-body'); if(!body) return;
    if(!appts||!appts.length){ body.innerHTML='<div class="empty">Nenhum agendamento ativo.</div>'; return; }
    const rev=appts.reduce((s,a)=>s+Number(a.price),0);
    body.innerHTML=
      '<div style="display:flex;gap:12px;margin-bottom:14px;">'
        +'<div style="flex:1;background:var(--card2);border-radius:10px;padding:12px;text-align:center;">'
          +'<div style="font-size:22px;font-weight:800;color:var(--text);">'+appts.length+'</div>'
          +'<div style="font-size:11px;color:var(--muted);margin-top:2px;">agendamento'+(appts.length>1?'s':'')+'</div>'
        +'</div>'
        +'<div style="flex:1;background:var(--card2);border-radius:10px;padding:12px;text-align:center;">'
          +'<div style="font-size:18px;font-weight:800;color:var(--gold);">'+fPrice(rev)+'</div>'
          +'<div style="font-size:11px;color:var(--muted);margin-top:2px;">faturamento</div>'
        +'</div>'
      +'</div>'
      +'<div style="border-top:1.5px solid var(--line);padding-top:12px;">'
      +appts.map(a=>
        '<div style="display:flex;align-items:center;gap:10px;padding:9px 0;border-bottom:1px solid var(--line);">'
          +'<span style="font-size:13px;font-weight:700;color:var(--gold);min-width:44px;">'+sanitize(a.time)+'</span>'
          +'<div style="flex:1;">'
            +'<div style="font-size:13px;font-weight:600;color:var(--text);">'+sanitize(a.service_name)+'</div>'
            +'<div style="font-size:12px;color:var(--muted);">'+sanitize(a.name)+'</div>'
          +'</div>'
          +'<span style="font-size:13px;color:var(--gold);font-weight:600;">'+fPrice(a.price)+'</span>'
        +'</div>'
      ).join('')
      +'</div>';
  }catch(e){
    const body=$i('chart-day-body');
    if(body) body.innerHTML='<div class="empty">'+ic('alert',15)+' '+sanitize(e.message)+'</div>';
  }
}

async function renderAgenda(){
  const b=$i('admin-body'); if(!b) return;
  b.innerHTML='<div class="date-row"><button class="dn" onclick="shiftDate(-1)" type="button">&lsaquo;</button><input type="date" id="a-date" value="'+S.aDate+'" onchange="S.aDate=this.value;renderAgenda()"><button class="dn" onclick="shiftDate(1)" type="button">&rsaquo;</button></div>'
    +(S.opMode?'':'<div class="ag-acts">'
        +'<button class="btn btn-p" onclick="openAddApptModal()" type="button">'+ic('plus',16)+' Novo agendamento</button>'
        +'<button class="btn btn-g" onclick="openLembretes()" type="button">'+ic('bell',16)+' Lembretes</button>'
        +'</div>')
    +'<div id="a-sum"></div>'
    +'<div id="a-espera"></div>'
    +'<div id="alist">'+skel(4)+'</div>';
  try{
    const [appts,scheds,blocks]=await Promise.all([
      dbGet('appointments',{'shop_id':'eq.'+S.shop.id,'date':'eq.'+S.aDate,'order':'time','select':'id,ticket_number,time,duration,service_name,name,phone,price,status,cancelled_at,attendance,date'},tok()),
      (S.schedules&&S.schedules.length)?Promise.resolve(S.schedules):dbGet('schedules',{'shop_id':'eq.'+S.shop.id,'select':'*'},tok()),
      dbGet('blocked_slots',{'shop_id':'eq.'+S.shop.id,'date':'eq.'+S.aDate,'select':'id,time'},tok())
    ]);
    const list=$i('alist'); if(!list) return;
    S.schedules=scheds||S.schedules||[];
    S.agenda=appts||[];
    renderDayTimeline(S.agenda,blocks||[]);
    esperaCarregar(S.aDate);
  }catch(e){
    const list=$i('alist'); if(list) list.innerHTML='<div class="empty">'+ic('alert',15)+' '+sanitize(e.message)+'<br><button class="btn btn-g" style="margin-top:12px;" onclick="renderAgenda()" type="button">Tentar novamente</button></div>';
  }
}

/* Monta a linha do tempo do dia: blocos proporcionais a duracao,
   janelas ociosas, almoco, bloqueios e marcador de agora. */
function renderDayTimeline(appts, blocks){
  const list=$i('alist'), sum=$i('a-sum'); if(!list) return;
  const dow=new Date(S.aDate+'T00:00:00').getDay();
  const sh=S.shop;
  const sched=(S.schedules||[]).find(x=>x.day_of_week===dow)||{is_open:true,open_time:sh.open_time,close_time:sh.close_time,lunch_start:sh.lunch_start,lunch_end:sh.lunch_end};
  const openM=toMin(sched.open_time||sh.open_time||'09:00');
  const closeM=toMin(sched.close_time||sh.close_time||'19:00');
  const lsM=toMin(sched.lunch_start||sh.lunch_start||'12:00');
  const leM=toMin(sched.lunch_end||sh.lunch_end||'13:30');
  const interval=sh.slot_interval||30;
  const active=appts.filter(a=>a.status!=='cancelled');
  const cancelled=appts.filter(a=>a.status==='cancelled');
  const fullBlock=(blocks||[]).some(x=>x.time===null);

  /* Resumo do dia: contagem, faturamento previsto e ocupacao */
  const booked=active.reduce((n,a)=>n+(a.duration||interval),0);
  const faltas=active.filter(a=>a.attendance==='no_show');
  /* Faturamento previsto ignora quem ja foi marcado como falta. */
  const revenue=active.filter(a=>a.attendance!=='no_show').reduce((n,a)=>n+Number(a.price||0),0);
  const lunchLen=(leM>lsM&&lsM>=openM&&leM<=closeM)?(leM-lsM):0;
  const capacity=Math.max(0,(closeM-openM)-lunchLen);
  const occ=(sched.is_open===false||fullBlock||!capacity)?0:Math.min(100,Math.round(booked/capacity*100));
  if(sum) sum.innerHTML='<div class="day-sum">'
    +'<div><b>'+active.length+'</b><span>agendamento'+(active.length===1?'':'s')+'</span></div>'
    +'<div><b>'+fPrice(revenue).replace('R$ ','')+'</b><span>'+(S.aDate<today()?'faturado':'previsto')+' (R$)</span></div>'
    +'<div><b>'+occ+'%</b><span>ocupação</span><div class="occ-bar"><i style="width:'+occ+'%"></i></div></div>'
    +(faltas.length?'<div class="ds-falta"><b>'+faltas.length+'</b><span>falta'+(faltas.length===1?'':'s')+'</span></div>':'')
    +'</div>';

  if(sched.is_open===false){
    list.innerHTML='<div class="empty">'+ic('ban',22)+'<br>Fechado em '+fDate(S.aDate)+'.</div>'+cancelledBlock(cancelled);
    return;
  }
  if(fullBlock){
    list.innerHTML='<div class="empty">'+ic('ban',22)+'<br>Dia inteiro bloqueado.</div>'+cancelledBlock(cancelled);
    return;
  }

  /* Ocupados = agendamentos + horarios bloqueados, em ordem */
  const busy=[];
  active.forEach(a=>{const st=toMin(a.time);busy.push({kind:'appt',s:st,e:st+(a.duration||interval),a:a});});
  (blocks||[]).filter(x=>x.time).forEach(x=>{const st=toMin(x.time);busy.push({kind:'block',s:st,e:st+interval});});
  busy.sort((x,y)=>x.s-y.s);

  const items=[];
  const pushGap=(a,z)=>{
    if(z-a<5) return;
    const l1=Math.max(a,lsM), l2=Math.min(z,leM);
    if(l1<l2){
      if(a<l1) items.push({kind:'gap',s:a,e:l1});
      items.push({kind:'lunch',s:l1,e:l2});
      if(l2<z) items.push({kind:'gap',s:l2,e:z});
    } else items.push({kind:'gap',s:a,e:z});
  };
  let cur=openM;
  busy.forEach(it=>{
    if(it.s>cur) pushGap(cur,it.s);
    items.push(it);
    cur=Math.max(cur,it.e);
  });
  if(cur<closeM) pushGap(cur,closeM);

  const isToday=S.aDate===today();
  const nowM=new Date().getHours()*60+new Date().getMinutes();
  let nowDone=!isToday||nowM<openM||nowM>closeM;
  /* Se agora cai no meio de uma janela livre (ou do almoco), a janela
     e partida em duas para a linha de agora ficar no lugar certo, e
     nao no fim da lista. */
  if(!nowDone){
    const ix=items.findIndex(it=>(it.kind==='gap'||it.kind==='lunch')&&it.s<nowM&&it.e>nowM);
    if(ix>=0){
      const g=items[ix], partes=[];
      if(nowM-g.s>=5) partes.push({kind:g.kind,s:g.s,e:nowM});
      if(g.e-nowM>=5) partes.push({kind:g.kind,s:nowM,e:g.e});
      items.splice(ix,1,...partes);
    }
  }
  let html='<div class="tl">';
  items.forEach(it=>{
    if(!nowDone && it.s>=nowM){
      html+='<div class="tl-now"><b>'+fromMin(nowM)+'</b><i></i><em>agora</em></div>';
      nowDone=true;
    }
    html+=tlRow(it,nowM,isToday,interval);
  });
  if(!nowDone) html+='<div class="tl-now"><b>'+fromMin(nowM)+'</b><i></i><em>agora</em></div>';
  html+='</div>';
  if(!items.length) html='<div class="empty">'+ic('calendar',22)+'<br>Nenhum agendamento em '+fDate(S.aDate)+'.</div>';
  list.innerHTML=html+cancelledBlock(cancelled);
}

function tlRow(it,nowM,isToday,interval){
  const t='<div class="tl-t">'+fromMin(it.s)+'</div>';
  const dur=it.e-it.s;
  if(it.kind==='appt'){
    const a=it.a;
    const past=isToday?it.e<=nowM:(S.aDate<today());
    const h=Math.max(54,Math.round(dur*0.95));
    const att=a.attendance||'pending';
    /* As acoes de presenca so aparecem depois do horario passar e
       enquanto ninguem marcou nada. Depois vira etiqueta. */
    const podeMarcar=past&&att==='pending'&&!S.opMode;
    const etiqueta=att==='done'?'<span class="att-tag att-ok">'+ic('userok',12)+' compareceu</span>'
                  :att==='no_show'?'<span class="att-tag att-no">'+ic('userx',12)+' faltou</span>':'';
    return t+'<div class="tl-b'+(past?' is-done':'')+(att==='no_show'?' is-noshow':'')+'" role="button" tabindex="0" style="min-height:'+h+'px" onclick="openApptTicket(\''+a.id+'\')">'
      +'<div class="tl-name">'+sanitize(a.name)+etiqueta+'</div>'
      +'<div class="tl-meta">'+sanitize(a.service_name)+' &middot; <span class="mono">'+dur+' min</span> &middot; <span class="mono">'+fPrice(a.price)+'</span></div>'
      +(a.ticket_number?'<div class="tl-tk">'+sanitize(a.ticket_number)+'</div>':'')
      +(podeMarcar?'<div class="tl-att">'
        +'<button type="button" class="att-b att-b-ok" onclick="event.stopPropagation();marcarPresenca(\''+a.id+'\',\'done\')">'+ic('userok',13)+' Veio</button>'
        +'<button type="button" class="att-b att-b-no" onclick="event.stopPropagation();marcarPresenca(\''+a.id+'\',\'no_show\')">'+ic('userx',13)+' Faltou</button>'
        +'</div>':'')
      +'</div>';
  }
  if(it.kind==='block'){
    return t+'<div class="tl-block" style="min-height:'+Math.max(32,Math.round(dur*0.5))+'px">'+ic('ban',14)+' Bloqueado</div>';
  }
  if(it.kind==='lunch'){
    return t+'<div class="tl-soft" style="min-height:'+Math.max(34,Math.round(dur*0.45))+'px">'+ic('coffee',14)+' Almoço &middot; <span class="mono">'+dur+' min</span></div>';
  }
  const h=Math.max(30,Math.min(72,Math.round(dur*0.5)));
  const label=dur>=60?(Math.floor(dur/60)+'h'+(dur%60?pad(dur%60):'')):(dur+' min');
  /* Janela que ja passou nao oferece encaixe. */
  const passou=isToday?it.e<=nowM:(S.aDate<today());
  /* Encaixe a partir de agora comeca no proximo horario redondo. */
  let ini=it.s;
  if(isToday&&ini<nowM) ini=nowM;
  if(ini%5) ini+=5-ini%5;
  const pode=!S.opMode&&!passou&&ini<it.e;
  return t+'<div class="tl-gap'+(passou?' is-past':'')+'" style="min-height:'+h+'px"><span><span class="mono">'+label+'</span> '+(passou?'sem atendimento':'livre'+(dur>=60?'s':''))+'</span>'
    +(pode?'<button type="button" onclick="openAddApptModal(\''+S.aDate+'\',\''+fromMin(ini)+'\')">encaixar</button>':'')+'</div>';
}

function cancelledBlock(cancelled){
  if(!cancelled.length) return '';
  return '<button type="button" id="tg-can" onclick="toggleCancelled()" style="background:none;border:none;color:var(--muted);font-size:13px;cursor:pointer;padding:16px 0 6px;display:flex;align-items:center;gap:6px;font-family:var(--font-body);">'
    +ic('chevron',13)+' Ver cancelados ('+cancelled.length+')</button>'
    +'<div id="can-wrap" style="display:none;">'
    +cancelled.map(a=>'<button type="button" class="tl-b is-cancel" style="border-radius:10px;margin-bottom:8px;" onclick="openApptTicket(\''+a.id+'\')">'
      +'<div class="tl-name"><span class="mono">'+sanitize(a.time)+'</span> &middot; '+sanitize(a.name)+'</div>'
      +'<div class="tl-meta">'+sanitize(a.service_name)+' &middot; <span class="mono">'+fPrice(a.price)+'</span></div></button>').join('')
    +'</div>';
}
function toggleCancelled(){
  const w=$i('can-wrap'), t=$i('tg-can'); if(!w||!t) return;
  const open=w.style.display!=='none';
  w.style.display=open?'none':'block';
  t.style.transform='';
  t.querySelector('svg').style.transform=open?'':'rotate(90deg)';
}

/* ── MODO OPERADOR (somente leitura) ── */
function opGuard(){
  if(S.opMode){ toastErr('Modo operador: somente leitura.'); return true; }
  return false;
}
async function showOpPicker(){
  clearOverlays();
  document.getElementById('app').innerHTML=
    '<div class="setup-wrap">'
    +'<div class="setup-head"><h1>Modo operador</h1><p>Escolha a barbearia que você quer inspecionar.</p></div>'
    +'<div class="gs-wrap">'+ic('search',17)+'<input type="text" id="op-q" placeholder="Filtrar por nome ou slug" autocomplete="off" oninput="opFilter()"></div>'
    +'<div id="op-list">'+skel(5)+'</div>'
    +'<button class="btn btn-g btn-block" style="margin-top:14px;" onclick="db.auth.signOut()" type="button">Sair da conta</button>'
    +'</div>';
  try{
    const rows=await dbGet('shops',{'select':'id,user_id,name,slug,barber_name,address,open_time,close_time,lunch_start,lunch_end,closed_days,slot_interval,cancel_hours,whatsapp,instagram','order':'name'},tok());
    S.opShops=rows||[];
    opRenderList(S.opShops);
  }catch(e){
    const l=$i('op-list'); if(l) l.innerHTML='<div class="empty">'+ic('alert',15)+' '+sanitize(e.message)+'</div>';
  }
}
function opFilter(){
  const q=($i('op-q').value||'').toLowerCase().trim();
  opRenderList(!q?S.opShops:S.opShops.filter(x=>(x.name||'').toLowerCase().includes(q)||(x.slug||'').toLowerCase().includes(q)));
}
function opRenderList(shops){
  const l=$i('op-list'); if(!l) return;
  if(!shops.length){ l.innerHTML='<div class="empty">'+ic('inbox',22)+'<br>Nenhuma barbearia encontrada.</div>'; return; }
  l.innerHTML='<div class="gs-res">'+shops.map(x=>
    '<div class="gs-item" onclick="opEnter(\''+x.id+'\')">'
    +'<div><b style="font-size:14px;">'+sanitize(x.name)+'</b>'
    +'<small><span class="mono">'+sanitize(x.slug)+'</span>'+(x.barber_name?' &middot; '+sanitize(x.barber_name):'')+'</small></div>'
    +ic('chevron',15)+'</div>').join('')+'</div>';
}
async function opEnter(id){
  const shop=(S.opShops||[]).find(x=>x.id===id); if(!shop) return;
  pararAoVivo();
  S.shop=shop;
  S.opMode=(shop.user_id!==S.session.user.id);
  S.schedules=[]; S.agenda=[]; S.gsCache=[]; S.aDate=today();
  try{
    const sv=await dbGet('services',{'shop_id':'eq.'+shop.id,'active':'eq.true','order':'sort_order','select':'*'},tok());
    S.svcs=sv||[];
  }catch(e){ S.svcs=[]; }
  showAdmin();
}
function opExit(){
  S.opMode=false; S.schedules=[]; S.agenda=[]; S.gsCache=[]; S.aDate=today();
  if(S.ownShop){ S.shop=S.ownShop; loadOwner().then(showAdmin); }
  else showOpPicker();
}

/* ── BUSCA GLOBAL (senha, nome ou telefone) ── */
let _gsT=null;
function gsInput(){
  const q=($i('gsq').value||'').trim();
  clearTimeout(_gsT);
  const box=$i('gsr'); if(!box) return;
  /* Na aba Clientes a mesma caixa filtra a lista, em vez de abrir
     o painel de resultados de agendamentos. Uma busca so. */
  if(S.tab==='clients'){ box.innerHTML=''; filterClients(q); return; }
  if(q.length<2){ box.innerHTML=''; return; }
  box.innerHTML='<div class="gs-res"><div style="padding:12px 14px;color:var(--muted);font-size:13px;">Buscando…</div></div>';
  _gsT=setTimeout(()=>gsSearch(q),350);
}
async function gsSearch(q){
  const box=$i('gsr'); if(!box) return;
  const digits=q.replace(/\D/g,'');
  const terms=['ticket_number.ilike.*'+q+'*','name.ilike.*'+q+'*'];
  if(digits.length>=4) terms.push('phone.ilike.*'+digits.slice(-5)+'*');
  try{
    const rows=await dbGet('appointments',{
      'shop_id':'eq.'+S.shop.id,
      'or':'('+terms.join(',')+')',
      'order':'date.desc,time.desc','limit':'8',
      'select':'id,ticket_number,name,phone,service_name,date,time,duration,price,status,cancelled_at,attendance'
    },tok());
    const box2=$i('gsr'); if(!box2) return;
    S.gsCache=rows||[];
    if(!S.gsCache.length){ box2.innerHTML='<div class="gs-res"><div style="padding:12px 14px;color:var(--muted);font-size:13px;">Nada encontrado.</div></div>'; return; }
    box2.innerHTML='<div class="gs-res">'+S.gsCache.map(a=>
      '<div class="gs-item" onclick="gsOpen(\''+a.id+'\')">'
      +'<div><b style="font-size:14px;">'+sanitize(a.name)+'</b>'
      +'<small><span class="mono">'+sanitize(a.ticket_number||'—')+'</span> &middot; '+fDate(a.date)+' &middot; <span class="mono">'+sanitize(a.time)+'</span></small></div>'
      +'<span class="chip '+(a.status==='cancelled'?'chip-cancel':'chip-ok')+'">'+(a.status==='cancelled'?'Cancelado':'Ativo')+'</span>'
      +'</div>').join('')+'</div>';
  }catch(e){
    const box2=$i('gsr'); if(box2) box2.innerHTML='<div class="gs-res"><div style="padding:12px 14px;color:var(--red);font-size:13px;">'+sanitize(e.message)+'</div></div>';
  }
}
async function gsOpen(id){
  const a=(S.gsCache||[]).find(x=>x.id===id); if(!a) return;
  const q=$i('gsq'); if(q) q.value='';
  const box=$i('gsr'); if(box) box.innerHTML='';
  if(a.date!==S.aDate||S.tab!=='agenda'){
    S.aDate=a.date;
    S.tab='agenda';
    document.querySelectorAll('.nav-tab').forEach(t=>t.classList.toggle('on',t.dataset.tab==='agenda'));
    await renderAgenda();
  }
  openApptTicket(id);
}

/* ── FICHA DO AGENDAMENTO (estilo ticket) ── */
function openApptTicket(id){
  const a=(S.agenda||[]).concat(S.gsCache||[]).find(x=>x.id===id);
  if(!a){ toastErr('Agendamento não encontrado.'); return; }
  const isCan=a.status==='cancelled';
  const st=toMin(a.time), en=st+(a.duration||30);
  const dateStr=a.date||S.aDate;
  const att=a.attendance||'pending';
  const jaPassou=dateStr<today()||(dateStr===today()&&en<=(new Date().getHours()*60+new Date().getMinutes()));
  const cell=(l,v)=>'<div class="tk-cell"><span>'+l+'</span><b>'+v+'</b></div>';
  const wa=(a.phone||'').replace(/\D/g,'').length>=10;
  const waMsg=encodeURIComponent('Olá, '+(a.name||'')+'! Passando para confirmar seu horário em '+(S.shop.name||'')+' no dia '+fDate(dateStr)+' às '+a.time+'.');
  showModal(
    '<div class="tk-head">'
      +'<div><div class="tk-lbl">Senha</div><div class="tk-num">'+sanitize(a.ticket_number||'—')+'</div></div>'
      +'<span class="chip '+(isCan?'chip-cancel':att==='no_show'?'chip-cancel':'chip-ok')+'">'
        +ic(isCan?'ban':att==='no_show'?'userx':att==='done'?'userok':'check',12)
        +(isCan?'Cancelado':att==='no_show'?'Faltou':att==='done'?'Compareceu':'Confirmado')+'</span>'
    +'</div>'
    +'<div class="tk-grid">'
      +cell('Cliente',sanitize(a.name||'—'))
      +cell('Telefone','<span class="mono">'+sanitize(a.phone||'—')+'</span>')
      +cell('Serviço',sanitize(a.service_name||'—'))
      +cell('Valor','<span class="mono">'+fPrice(a.price)+'</span>')
      +cell('Data',fDate(dateStr))
      +cell('Horário','<span class="mono">'+sanitize(a.time)+'–'+fromMin(en)+'</span>')
    +'</div>'
    +'<div class="tk-log" id="tk-log">'
      +'<div>'+ic('calendar',14)+' Agendado para '+fDate(dateStr)+' às <span class="mono">'+sanitize(a.time)+'</span></div>'
      +'<div>'+ic('clock',14)+' Duração de <span class="mono">'+(a.duration||30)+' min</span></div>'
      +(isCan&&a.cancelled_at?'<div style="color:var(--bad);">'+ic('ban',14)+' Cancelado em '+new Date(a.cancelled_at).toLocaleString('pt-BR')+'</div>':'')
      +'<div id="tk-hist" style="color:var(--subtle);">'+ic('refresh',14)+' Carregando histórico…</div>'
      +'<div id="tk-prod" style="display:none;"></div>'
    +'</div>'
    +((!isCan&&!S.opMode&&jaPassou)?'<div class="tk-att">'
        +'<div class="tk-att-l">'+ic('user',13)+' O cliente compareceu?</div>'
        +'<div class="tk-att-b">'
        +'<button type="button" class="att-b att-b-ok'+(att==='done'?' is-on':'')+'" onclick="marcarPresenca(\''+a.id+'\',\''+(att==='done'?'pending':'done')+'\')">'+ic('userok',14)+' Veio</button>'
        +'<button type="button" class="att-b att-b-no'+(att==='no_show'?' is-on':'')+'" onclick="marcarPresenca(\''+a.id+'\',\''+(att==='no_show'?'pending':'no_show')+'\')">'+ic('userx',14)+' Faltou</button>'
        +'</div></div>':'')
    +((!isCan&&!S.opMode)?'<button class="btn btn-g btn-block" style="margin-bottom:8px;" onclick="vendaDoAppt(\''+a.id+'\')" type="button">'+ic('cart',16)+' Vender produto</button>':'')
    +(wa?'<a class="btn btn-wa btn-block" style="margin-bottom:8px;text-decoration:none;" target="_blank" href="https://wa.me/'+fmtWA(a.phone)+'?text='+waMsg+'">'+ic('message',16)+' Falar no WhatsApp</a>':'')
    +botaoPedirAvaliacao(a)
    +'<div class="modal-footer">'
      +'<button class="btn btn-g" onclick="closeModal()" type="button">Fechar</button>'
      +((isCan||S.opMode)?'':'<button class="btn btn-r" onclick="adminCancelAppt(\''+a.id+'\')" type="button">Cancelar agendamento</button>')
    +'</div>'
  );
  loadApptHistory(a);
  loadApptProdutos(a);
}

async function loadApptHistory(a){
  const el=$i('tk-hist'); if(!el||!a.phone) return;
  try{
    /* Uma chamada agregada no banco no lugar de baixar o historico inteiro. */
    const h=await _db('POST','rpc/cliente_historico',{},{p_shop_id:S.shop.id,p_phone:a.phone},tok());
    const el2=$i('tk-hist'); if(!el2) return;
    const done=Number(h?.visitas||0), canc=Number(h?.cancelamentos||0), falt=Number(h?.faltas||0);
    el2.style.color=(canc+falt)>=3?'var(--bad)':'var(--muted)';
    el2.innerHTML=ic('user',14)+' '+done+' visita'+(done===1?'':'s')+' anterior'+(done===1?'':'es')
      +(canc?' &middot; <b>'+canc+' cancelamento'+(canc===1?'':'s')+'</b>':'')
      +(falt?' &middot; <b>'+falt+' falta'+(falt===1?'':'s')+'</b>':'');
  }catch(e){ const el2=$i('tk-hist'); if(el2) el2.remove(); }
}

/* ── LEMBRETES EM LOTE ──
   Abre o WhatsApp ja com a mensagem pronta, um cliente por vez.
   O que ja foi enviado fica marcado no proprio aparelho, para o
   barbeiro nao se perder no meio da lista. */
function lbKey(date){ return 'cb_lemb_'+(S.shop?S.shop.id:'x')+'_'+date; }
function lbEnviados(date){
  try{ return JSON.parse(localStorage.getItem(lbKey(date))||'[]'); }catch(e){ return []; }
}
function lbMarcar(id,date){
  try{
    const l=lbEnviados(date);
    if(l.indexOf(id)<0){ l.push(id); localStorage.setItem(lbKey(date),JSON.stringify(l)); }
  }catch(e){}
  const el=$i('lb-'+id); if(el) el.classList.add('is-sent');
  const n=$i('lb-cont'); if(n) n.textContent=lbEnviados(date).length;
}
function openLembretes(dia){
  if(opGuard()) return;
  const d=new Date(); d.setDate(d.getDate()+(dia===undefined?1:dia));
  const ds=d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate());
  const offset=(dia===undefined?1:dia);
  showModal('<h3>'+ic('bell',18)+' Lembretes</h3>'
    +'<p class="modal-sub">Confirme a presenca dos clientes antes do dia comecar.</p>'
    +'<div class="lb-day">'
      +'<button type="button" class="'+(offset===0?'is-on':'')+'" onclick="openLembretes(0)">Hoje</button>'
      +'<button type="button" class="'+(offset===1?'is-on':'')+'" onclick="openLembretes(1)">Amanha</button>'
      +'<button type="button" class="'+(offset===2?'is-on':'')+'" onclick="openLembretes(2)">Depois</button>'
    +'</div>'
    +'<div id="lb-list">'+skel(4)+'</div>'
    +'<button class="btn btn-g btn-block" style="margin-top:14px;" onclick="closeModal()" type="button">Fechar</button>');
  loadLembretes(ds);
}
async function loadLembretes(ds){
  const el=$i('lb-list'); if(!el) return;
  try{
    const rows=await dbGet('appointments',{
      'shop_id':'eq.'+S.shop.id,'date':'eq.'+ds,'status':'neq.cancelled','order':'time',
      'select':'id,time,name,phone,service_name,price'
    },tok());
    const el2=$i('lb-list'); if(!el2) return;
    const list=(rows||[]).filter(a=>(a.phone||'').replace(/\D/g,'').length>=10);
    if(!list.length){ el2.innerHTML='<div class="empty" style="padding:22px;">'+ic('inbox',20)+'<br>Nenhum agendamento com telefone em '+fDate(ds)+'.</div>'; return; }
    const enviados=lbEnviados(ds);
    el2.innerHTML='<div style="font-size:12px;color:var(--muted);margin-bottom:6px;">'
        +fDate(ds)+' &middot; <b id="lb-cont">'+enviados.length+'</b> de '+list.length+' avisados</div>'
      +list.map(a=>{
        const msg=encodeURIComponent('Olá, '+(a.name||'')+'! Passando para lembrar do seu horário na '+(S.shop.name||'')
          +' em '+fDate(ds)+' às '+a.time+' ('+(a.service_name||'')+').'
          +' Se precisar remarcar, é só tocar no link e ir em "Ver meus agendamentos": '+linkDaBarbearia(S.shop.slug));
        const on=enviados.indexOf(a.id)>=0;
        return '<div class="lb-item">'
          +'<div class="lb-info"><b>'+sanitize(a.name||'—')+'</b>'
          +'<small><span class="mono">'+sanitize(a.time)+'</span> &middot; '+sanitize(a.service_name||'')+'</small></div>'
          +'<a class="lb-go'+(on?' is-sent':'')+'" id="lb-'+a.id+'" target="_blank" rel="noopener"'
          +' href="https://wa.me/'+fmtWA(a.phone)+'?text='+msg+'"'
          +' onclick="lbMarcar(\''+a.id+'\',\''+ds+'\')">'+ic('message',13)+(on?' enviado':' avisar')+'</a>'
          +'</div>';
      }).join('');
  }catch(e){
    const el2=$i('lb-list'); if(el2) el2.innerHTML='<div class="empty">'+ic('alert',15)+' '+sanitize(e.message)+'</div>';
  }
}

/* ── COMPARECIMENTO ──
   Escrita passa por RPC: so o dono da barbearia altera, e o
   operador continua barrado no banco, nao so na interface. */
async function marcarPresenca(id, valor){
  if(opGuard()) return;
  try{
    await _db('POST','rpc/marcar_presenca',{},{p_id:id,p_valor:valor},tok());
    const a=(S.agenda||[]).find(x=>x.id===id); if(a) a.attendance=valor;
    const g=(S.gsCache||[]).find(x=>x.id===id); if(g) g.attendance=valor;
    toastOk(valor==='no_show'?'Marcado como falta.':valor==='done'?'Presenca confirmada.':'Marcacao removida.');
    closeModal();
    if(S.tab==='agenda') renderAgenda();
  }catch(e){ toastErr(sanitize(e.message)); }
}

function shiftDate(d){ const dt=new Date(S.aDate+'T00:00:00'); dt.setDate(dt.getDate()+d); S.aDate=dt.getFullYear()+'-'+pad(dt.getMonth()+1)+'-'+pad(dt.getDate()); renderAgenda(); }

/* ── Novo agendamento (admin) ───────────────────────────────────── */
function goBooking(slug){
  document.getElementById('app').innerHTML='<div class="loadscreen"><div class="spinner"></div></div>';
  loadBooking(slug);
}
function openAddApptModal(preDate,preTime){
  S.preTime=preTime||null;
  if(!S.svcs||!S.svcs.length){
    toastErr('Cadastre ao menos um serviço antes de agendar.');
    return;
  }
  const svcOptions=S.svcs.map(s=>'<option value="'+s.id+'" data-dur="'+s.duration+'" data-price="'+s.price+'">'+sanitize(s.name)+' · '+fPrice(s.price)+'</option>').join('');
  showModal(
    '<h3>Novo agendamento</h3>'
    +'<div class="fld"><label>Nome do cliente *</label><input id="aa-name" type="text" placeholder="Ex: João Silva" autocomplete="off"></div>'
    +'<div class="fld"><label>Telefone *</label><input id="aa-phone" type="tel" placeholder="(99) 99999-9999"></div>'
    +'<div class="fld"><label>Serviço *</label><select id="aa-svc" onchange="loadAdminSlots()">'+svcOptions+'</select></div>'
    +'<div class="fld"><label>Data *</label><input id="aa-date" type="date" value="'+(preDate||S.aDate)+'" onchange="loadAdminSlots()"></div>'
    +'<div class="fld"><label>Horário *</label><select id="aa-time"><option value="">Carregando…</option></select></div>'
    +'<p id="aa-err" class="ferr" style="min-height:18px;"></p>'
    +'<div class="modal-footer">'
      +'<button class="btn btn-g" onclick="closeModal()" type="button">Cancelar</button>'
      +'<button class="btn btn-p" id="aa-save-btn" onclick="saveAdminAppt()" type="button">Salvar</button>'
    +'</div>'
  );
  loadAdminSlots();
}

async function loadAdminSlots(){
  const datEl=$i('aa-date'), svcEl=$i('aa-svc'), timeEl=$i('aa-time');
  if(!datEl||!svcEl||!timeEl) return;
  const date=datEl.value;
  const svcOpt=svcEl.selectedOptions[0];
  const dur=svcOpt?parseInt(svcOpt.getAttribute('data-dur')||'30'):30;
  if(!date){ timeEl.innerHTML='<option value="">Escolha uma data</option>'; return; }
  timeEl.innerHTML='<option value="">Carregando…</option>';
  try{
    const dow=new Date(date+'T00:00:00').getDay();
    const sched=(S.schedules||[]).find(s=>s.day_of_week===dow)||{is_open:true,open_time:S.shop.open_time||'09:00',close_time:S.shop.close_time||'19:00',lunch_start:S.shop.lunch_start||'12:00',lunch_end:S.shop.lunch_end||'13:30'};
    if(!sched.is_open){ timeEl.innerHTML='<option value="">Dia fechado</option>'; return; }
    const [appts,blocks]=await Promise.all([
      dbGet('appointments',{'shop_id':'eq.'+S.shop.id,'date':'eq.'+date,'status':'neq.cancelled','select':'time,duration'},tok()),
      dbGet('blocked_slots',{'shop_id':'eq.'+S.shop.id,'date':'eq.'+date,'select':'time'},tok()),
    ]);
    const fullBlock=(blocks||[]).some(b=>b.time===null);
    if(fullBlock){ timeEl.innerHTML='<option value="">Dia bloqueado</option>'; return; }
    const bookedRanges=(appts||[]).map(a=>({s:toMin(a.time),e:toMin(a.time)+a.duration}));
    const blockedSet=new Set((blocks||[]).map(b=>b.time).filter(Boolean));
    const interval=S.shop.slot_interval||30;
    const openM=toMin(sched.open_time), closeM=toMin(sched.close_time);
    const lsM=toMin(sched.lunch_start), leM=toMin(sched.lunch_end);
    const available=[];
    for(let t=openM;t+dur<=closeM;t+=interval){
      if(t<leM&&t+dur>lsM) continue;
      const tStr=fromMin(t);
      if(blockedSet.has(tStr)) continue;
      const conflict=bookedRanges.some(r=>t<r.e&&t+dur>r.s);
      if(!conflict) available.push(tStr);
    }
    if(!available.length){ timeEl.innerHTML='<option value="">Sem horários disponíveis</option>'; return; }
    timeEl.innerHTML=available.map(t=>'<option value="'+t+'">'+t+'</option>').join('');
    if(S.preTime&&available.indexOf(S.preTime)>=0){ timeEl.value=S.preTime; }
    S.preTime=null;
  }catch(e){
    timeEl.innerHTML='<option value="">Erro ao carregar</option>';
  }
}

async function saveAdminAppt(){
  if(opGuard()) return;
  const name=($i('aa-name')?.value||'').trim();
  const phone=($i('aa-phone')?.value||'').trim();
  const svcEl=$i('aa-svc');
  const date=$i('aa-date')?.value||'';
  const time=$i('aa-time')?.value||'';
  const err=$i('aa-err');
  const btn=$i('aa-save-btn');
  if(err) err.textContent='';
  if(!name){ if(err) err.textContent='Nome obrigatório.'; return; }
  if(!phone){ if(err) err.textContent='Telefone obrigatório.'; return; }
  /* Mesma regra do agendamento publico. Sem isso entrava "22" na base
     e o cliente virava uma ficha separada na aba Clientes. */
  if(phone.replace(/\D/g,'').length<10){ if(err) err.textContent='Telefone inválido (mínimo 10 dígitos).'; return; }
  if(!date){ if(err) err.textContent='Data obrigatória.'; return; }
  if(!time){ if(err) err.textContent='Escolha um horário disponível.'; return; }
  const svcOpt=svcEl?.selectedOptions[0];
  const svcId=svcEl?.value;
  const svc=S.svcs.find(s=>s.id===svcId)||{name:svcOpt?.text||'',duration:parseInt(svcOpt?.getAttribute('data-dur')||'30'),price:parseFloat(svcOpt?.getAttribute('data-price')||'0')};
  if(btn){ btn.disabled=true; btn.textContent='Salvando…'; }
  try{
    const [,mm,dd]=date.split('-');
    const prefix=(S.shop.slug||'SHP').toUpperCase().replace(/[^A-Z0-9]/g,'').slice(0,3);
    /* Conta TODAS as linhas do dia, inclusive canceladas — igual faz a
       RPC criar_agendamento. Contar so as ativas fazia a senha de um
       cancelado ser reaproveitada pelo proximo cliente. */
    const existing=await dbGet('appointments',{'shop_id':'eq.'+S.shop.id,'date':'eq.'+date,'select':'id'},tok())||[];
    const ticketNumber=prefix+'-'+dd+mm+'-'+pad(existing.length+1);
    await dbPost('appointments',{
      shop_id:S.shop.id, ticket_number:ticketNumber,
      service_id:svcId, service_name:svc.name, duration:svc.duration, price:svc.price,
      date, time, name, phone
    },tok());
    closeModal();
    toastOk('Agendamento criado.');
    S.aDate=date;
    renderAgenda();
    // WhatsApp
    const phoneDigits=(phone||'').replace(/[^0-9]/g,'');
    const phoneWa=phoneDigits.length===11?'55'+phoneDigits:phoneDigits.length===10?'550'+phoneDigits:phoneDigits;
    const shopName=S.shop?.name||'Central Barber';
    const msgWa=encodeURIComponent(
      'Olá, '+name+'!\n'
      +'Seu agendamento foi confirmado em *'+shopName+'*.\n\n'
      +'*Data:* '+fDate(date)+'\n'
      +'*Horário:* '+time+'\n'
      +'*Serviço:* '+svc.name+'\n'
      +'*Valor:* '+fPrice(svc.price)+'\n\n'
      +'Qualquer dúvida, é só chamar!'
    );
    if(phoneWa.length>=10){
      const waUrl='https://wa.me/'+phoneWa+'?text='+msgWa;
      showModal(
        '<h3>'+ic('message',18)+' Notificar cliente</h3>'
        +'<p class="modal-sub">Deseja enviar a confirmação do agendamento para <strong>'+sanitize(name)+'</strong> via WhatsApp?</p>'
        +'<div class="card" style="margin-bottom:16px;font-size:13.5px;line-height:1.8;color:var(--muted);">'
          +ic('calendar',14)+' <strong style=\\"color:var(--text)\\">'+fDate(date)+'</strong> &middot; '
          +' '+ic('clock',14)+' <strong style=\\"color:var(--text)\\">'+time+'</strong><br>'
          +ic('scissors',14)+' '+sanitize(svc.name)+' &middot; '+fPrice(svc.price)
        +'</div>'
        +'<div class="modal-footer">'
          +'<button class="btn btn-g" onclick="closeModal()" type="button">Agora não</button>'
          +'<a class="btn btn-wa" href="'+waUrl+'" target="_blank" onclick="closeModal()" style="text-decoration:none;"><svg width="17" height="17" viewBox="0 0 32 32" fill="currentColor" style="flex-shrink:0;vertical-align:middle"><path d="M16 0C7.163 0 0 7.163 0 16c0 2.822.736 5.478 2.027 7.788L0 32l8.418-2.004A15.938 15.938 0 0 0 16 32c8.837 0 16-7.163 16-16S24.837 0 16 0zm0 29.333a13.27 13.27 0 0 1-6.756-1.843l-.484-.287-5.002 1.191 1.234-4.867-.316-.5A13.267 13.267 0 0 1 2.667 16C2.667 8.636 8.636 2.667 16 2.667S29.333 8.636 29.333 16 23.364 29.333 16 29.333zm7.27-9.778c-.398-.199-2.354-1.161-2.72-1.294-.365-.133-.631-.199-.897.2-.265.398-1.029 1.294-1.261 1.56-.232.265-.465.298-.863.1-.398-.2-1.682-.62-3.204-1.977-1.184-1.057-1.983-2.362-2.215-2.76-.232-.398-.025-.613.174-.811.179-.178.398-.465.597-.697.2-.232.266-.398.399-.664.133-.265.066-.497-.033-.696-.1-.199-.897-2.162-1.229-2.96-.324-.777-.652-.672-.897-.684l-.764-.013c-.266 0-.697.1-1.062.497-.365.398-1.395 1.362-1.395 3.32s1.428 3.85 1.627 4.116c.2.265 2.81 4.29 6.808 6.018.952.411 1.695.657 2.273.841.955.304 1.824.261 2.511.158.766-.114 2.354-.962 2.686-1.891.333-.93.333-1.727.233-1.892-.1-.164-.365-.265-.763-.464z"/></svg> Enviar no WhatsApp</a>'
        +'</div>'
      );
    }
  }catch(e){
    if(err) err.textContent='Erro: '+sanitize(e.message);
    if(btn){ btn.disabled=false; btn.textContent='Salvar'; }
  }
}

function adminCancelAppt(id){
  showModal('<h3>Cancelar agendamento?</h3><p class="modal-sub">O horário será liberado e o histórico mantido.</p><div class="modal-footer"><button class="btn btn-g" onclick="closeModal()" type="button">Voltar</button><button class="btn btn-r" onclick="confirmAdminCancel(\''+id+'\')" type="button">Confirmar cancelamento</button></div>');
}
async function confirmAdminCancel(id){
  if(opGuard()) return;
  closeModal();
  try{
    await dbPatch('appointments',{'id':'eq.'+id},{status:'cancelled',cancelled_at:new Date().toISOString()},tok());
    toastOk('Agendamento cancelado. Histórico mantido.');
    renderAgenda();
    esperaAposCancelar(id);
  }catch(e){ toastErr('Erro: '+e.message); }
}

async function renderClients(){
  const b=$i('admin-body'); if(!b) return;
  b.innerHTML='<div class="cli-sort" id="cli-sort"></div><div id="cli-list">'+skel(5)+'</div>';
  renderCliSort();
  try{
    /* Agregacao feita no banco. Antes esta tela baixava a tabela
       inteira de agendamentos so para contar visitas no navegador. */
    const rows=await _db('POST','rpc/clientes_resumo',{},{p_shop_id:S.shop.id},tok());
    window._CB_clients=Array.isArray(rows)?rows:[];
    renderClientList(window._CB_clients);
  }catch(e){
    const list=$i('cli-list'); if(list) list.innerHTML='<div class="empty">'+ic('alert',15)+' '+sanitize(e.message)+'</div>';
  }
}
/* ── ORDENACAO DA LISTA DE CLIENTES ── */
const CLI_SORTS=[
  {k:'recent', l:'Recentes', f:(a,b)=>String(b.last_date||'').localeCompare(String(a.last_date||''))},
  {k:'value',  l:'Maior valor', f:(a,b)=>Number(b.total||0)-Number(a.total||0)},
  {k:'visits', l:'Mais visitas', f:(a,b)=>Number(b.visits||0)-Number(a.visits||0)},
  {k:'risk',   l:'Faltas', f:(a,b)=>(Number(b.no_shows||0)+Number(b.cancels||0))-(Number(a.no_shows||0)+Number(a.cancels||0))}
];
function renderCliSort(){
  const el=$i('cli-sort'); if(!el) return;
  el.innerHTML=CLI_SORTS.map(o=>'<button type="button" class="cs-b'+(S.cliSort===o.k?' is-on':'')
    +'" onclick="setCliSort(\''+o.k+'\')">'+o.l+'</button>').join('');
}
function setCliSort(k){
  S.cliSort=k; renderCliSort();
  filterClients(($i('gsq')||{}).value||'');
}
function sortClients(list){
  const o=CLI_SORTS.find(x=>x.k===S.cliSort)||CLI_SORTS[0];
  /* copia antes de ordenar: o array original e o cache da aba */
  return list.slice().sort(o.f);
}

function renderClientList(clients){
  const list=$i('cli-list'); if(!list) return;
  if(!clients.length){list.innerHTML='<div class="empty">'+ic('users',22)+'<br>Nenhum cliente encontrado.</div>';return;}
  clients=sortClients(clients);
  list.innerHTML='<div class="cli-count">'+clients.length+' cliente'+(clients.length===1?'':'s')
    +(S.cliSort==='value'?' · '+fPrice(clients.reduce((n,c)=>n+Number(c.total||0),0))+' no total':'')+'</div>';
  const destaque=(S.cliSort==='value'||S.cliSort==='visits');
  clients.forEach((c,i)=>{
    const visits=Number(c.visits||0), canc=Number(c.cancels||0), no=Number(c.no_shows||0);
    const row=document.createElement('div'); row.className='client-row';
    const alerta=(no||canc)
      ? '<div class="cli-alert">'+(no?no+' falta'+(no===1?'':'s'):'')+(no&&canc?' &middot; ':'')+(canc?canc+' cancel.':'')+'</div>'
      : '';
    row.innerHTML='<div><div class="cli-head">'+(destaque&&i<3?'<span class="cli-pos cli-pos-'+(i+1)+'">'+(i+1)+'</span>':'')
      +'<div class="client-name">'+sanitize(c.name||'—')+'</div></div>'
      +'<div class="client-meta">'+sanitize(c.phone||'')+' · último: '+(c.last_date?new Date(c.last_date+'T00:00:00').toLocaleDateString('pt-BR'):'--')+'</div></div>'
      +alerta
      +'<div class="client-badge">'+visits+'x<br>'+fPrice(c.total)+'</div>';
    row.onclick=()=>openClientModal(c);
    list.appendChild(row);
  });
}
function filterClients(termo){
  const q=String(termo!==undefined?termo:'').trim().toLowerCase();
  const all=window._CB_clients||[];
  if(!q){renderClientList(all);return;}
  const d=q.replace(/\D/g,'');
  renderClientList(all.filter(c=>(c.name||'').toLowerCase().includes(q)||(d&&(c.phone||'').replace(/\D/g,'').includes(d))));
}
function openClientModal(c){
  const visits=Number(c.visits||0), canc=Number(c.cancels||0), no=Number(c.no_shows||0);
  const tot=Number(c.all_count||0);
  const faltaRate=tot?Math.round(no/tot*100):0;
  const cancelRate=tot?Math.round(canc/tot*100):0;
  const linhas=[];
  if(no) linhas.push('<span style="color:var(--bad);font-weight:700;">'+no+' falta'+(no===1?'':'s')+' ('+faltaRate+'%)</span>');
  if(canc) linhas.push('<span style="color:var(--red);font-weight:700;">'+canc+' cancelamento'+(canc===1?'':'s')+' ('+cancelRate+'%)</span>');
  const statLine=linhas.length?'<div style="margin-bottom:12px;font-size:13px;display:flex;gap:12px;flex-wrap:wrap;">'+linhas.join('')+'</div>':'';
  const wa=c.phone?'<a href="https://wa.me/'+fmtWA(c.phone)+'" target="_blank" class="btn btn-wa btn-block" style="margin-top:16px;">'+ic('message',16)+' Enviar mensagem no WhatsApp</a>':'';
  showModal('<h3>'+sanitize(c.name||'—')+'</h3>'
    +'<p class="modal-sub">'+sanitize(c.phone||'')+' · '+visits+' visita'+(visits!==1?'s':'')+' · Total: '+fPrice(c.total)+'</p>'
    +statLine
    +'<div id="cli-fid"></div>'
    +'<div style="border-top:1.5px solid var(--line);padding-top:14px;" id="cli-hist">'+skel(3)+'</div>'
    +wa+'<button class="btn btn-g btn-block" style="margin-top:8px;" onclick="closeModal()" type="button">Fechar</button>');
  loadClientHistory(c.phone);
  fidPainelCarregar(c.phone);
}
async function loadClientHistory(phone){
  const el=$i('cli-hist'); if(!el||!phone) return;
  try{
    const h=await _db('POST','rpc/cliente_historico',{},{p_shop_id:S.shop.id,p_phone:phone},tok());
    const el2=$i('cli-hist'); if(!el2) return;
    const itens=(h&&h.itens)||[];
    if(!itens.length){ el2.innerHTML='<div style="color:var(--muted);font-size:13px;">Sem historico.</div>'; return; }
    el2.innerHTML=itens.map(a=>{
      const isCan=a.status==='cancelled';
      const isNo=!isCan&&a.attendance==='no_show';
      const tag=isCan?'<span class="att-tag att-no">cancelado</span>':isNo?'<span class="att-tag att-no">faltou</span>':'';
      const risco=isCan||isNo;
      return '<div class="hist-item"><div><b style="'+(risco?'text-decoration:line-through;color:var(--muted);':'')+'">'+sanitize(a.service_name||'—')+'</b>'+tag
        +'<div style="font-size:12px;color:var(--muted);">'+new Date(a.date+'T00:00:00').toLocaleDateString('pt-BR')+(a.time?' · '+sanitize(a.time):'')+'</div></div>'
        +'<div style="font-weight:600;color:'+(risco?'var(--muted)':'inherit')+';">'+fPrice(a.price)+'</div></div>';
    }).join('');
  }catch(e){ const el2=$i('cli-hist'); if(el2) el2.innerHTML='<div style="color:var(--muted);font-size:13px;">'+sanitize(e.message)+'</div>'; }
}

async function renderServices(){
  const b=$i('admin-body'); if(!b) return;
  b.innerHTML='<div id="svclist"></div><button class="btn btn-g btn-block" style="margin-top:10px;" onclick="openAddSvcModal()" type="button">+ Adicionar serviço</button>';
  if(!S.svcs.length){$i('svclist').innerHTML='<div class="empty">'+ic('scissors',22)+'<br>Nenhum serviço. Adicione um para começar.</div>';return;}
  const list=$i('svclist');
  S.svcs.forEach(s=>{
    const row=document.createElement('div'); row.className='svc-row';
    row.innerHTML='<div><b>'+sanitize(s.name)+'</b><p style="font-size:12.5px;color:var(--muted);">'+s.duration+' min</p></div>'
      +'<div style="display:flex;align-items:center;gap:12px;"><span class="svc-price">'+fPrice(s.price)+'</span><button class="btn btn-r btn-sm" onclick="deleteSvc(\''+s.id+'\')" type="button">Remover</button></div>';
    list.appendChild(row);
  });
}
function deleteSvc(id){
  showModal('<h3>Remover serviço?</h3><p class="modal-sub">Esta ação não pode ser desfeita.</p><div class="modal-footer"><button class="btn btn-g" onclick="closeModal()" type="button">Cancelar</button><button class="btn btn-r" onclick="confirmDelSvc(\''+id+'\')" type="button">Remover</button></div>');
}
async function confirmDelSvc(id){
  if(opGuard()) return;
  closeModal();
  try{
    await dbDel('services',{'id':'eq.'+id},tok());
    S.svcs=S.svcs.filter(s=>s.id!==id); renderServices(); toastOk('Serviço removido.');
  }catch(e){ toastErr('Erro: '+e.message); }
}
function openAddSvcModal(){
  showModal('<h3>Novo serviço</h3><div class="fld"><label>Nome *</label><input id="mn" type="text" placeholder="Ex: Corte Degraê"></div><div class="two-col"><div class="fld"><label>Duração (min)</label><input id="md" type="number" value="30" min="5" max="480"></div><div class="fld"><label>Preço (R$)</label><input id="mp" type="number" value="35" min="0" step="0.50"></div></div><p id="merr" class="ferr" style="min-height:18px;"></p><div class="modal-footer"><button class="btn btn-g" onclick="closeModal()" type="button">Cancelar</button><button class="btn btn-p" onclick="saveNewSvc()" type="button">Salvar</button></div>');
}
async function saveNewSvc(){
  if(opGuard()) return;
  const name=($i('mn').value||'').trim(), dur=parseInt($i('md').value)||0, price=parseFloat($i('mp').value)||0, err=$i('merr');
  err.textContent='';
  if(!name){err.textContent='Digite o nome.';return;}
  if(dur<5){err.textContent='Duração mínima: 5 minutos.';return;}
  if(price<0){err.textContent='Preço inválido.';return;}
  try{
    const rows=await dbPost('services',{shop_id:S.shop.id,name,duration:dur,price,active:true,sort_order:S.svcs.length},tok());
    if(rows&&rows[0]) S.svcs.push(rows[0]);
    closeModal(); renderServices(); toastOk('Serviço adicionado!');
  }catch(e){ err.textContent='Erro: '+sanitize(e.message); }
}

