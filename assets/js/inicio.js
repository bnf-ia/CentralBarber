/* Roteador, tela inicial, login/cadastro e configuração inicial da barbearia. */
/* ── ROUTER ── */
async function init(){
  const slug=new URLSearchParams(location.search).get('shop');
  try{
    const {data:{session}}=await Promise.race([
      db.auth.getSession(),
      new Promise((_,rej)=>setTimeout(()=>rej(new Error('timeout')),7000))
    ]);
    S.session=session;
    if(slug) return loadBooking(slug);
    if(S.session){ await loadOwner(); return routeAfterAuth(); }
  }catch(e){
    if(slug) return loadBooking(slug);
  }
  showLanding();
  /* Vindo da página de vendas (barbeiro.html): abre direto o cadastro ou o login. */
  const qp=new URLSearchParams(location.search);
  if(qp.has('cadastro')) showAuth('signup');
  else if(qp.has('entrar')) showAuth('login');
}

db.auth.onAuthStateChange(async(ev,session)=>{
  if(new URLSearchParams(location.search).get('shop')) return;
  const wasIn=!!S.session; S.session=session;
  if(ev==='PASSWORD_RECOVERY'){ showNewPassword(); return; }
  if(ev==='SIGNED_OUT'&&wasIn){ pararAoVivo(); S.shop=null;S.svcs=[];clearOverlays();showLanding(); }
});

function routeAfterAuth(){
  if(S.shop) return showAdmin();
  if(S.isAdmin) return showOpPicker();
  return showSetup();
}

async function loadOwner(){
  if(!S.session) return;
  try{
    const rows=await dbGet('shops',{'user_id':'eq.'+S.session.user.id,'select':'*','limit':1},tok());
    S.shop=(rows&&rows[0])||null;
    S.ownShop=S.shop;
    /* A tabela admins pode nem existir: se falhar, segue como barbeiro comum. */
    try{
      const ad=await dbGet('admins',{'user_id':'eq.'+S.session.user.id,'select':'user_id','limit':1},tok());
      S.isAdmin=!!(ad&&ad.length);
    }catch(e){ S.isAdmin=false; }
    if(S.shop){
      const sv=await dbGet('services',{'shop_id':'eq.'+S.shop.id,'active':'eq.true','order':'sort_order','select':'*'},tok());
      S.svcs=sv||[];
    }
  }catch(e){ console.error('loadOwner:',e.message); }
}

/* ── LANDING ── */
let _lpT=null;
function showLanding(){
  clearOverlays();
  document.getElementById('app').innerHTML=
    '<div class="lp-wrap">'
    +'<div class="lp-icon" style="width:96px;height:96px;"><img src="'+LOGO_B64+'" style="width:96px;height:96px;object-fit:contain;" alt="Central Barber"></div>'
    +'<div class="lp-badge">Agendamento Online</div>'
    +'<h1 class="lp-title">CENTRAL<br>BARBER</h1>'
    +'<p class="lp-tagline">Encontre sua barbearia e agende em segundos.</p>'
    +'<div class="lp-near" id="lp-favs"></div>'
    +'<div class="lp-near">'
      +'<button class="lp-near-btn" type="button" onclick="buscarPerto()">'+ic('nav',16)+' Barbearias perto de mim</button>'
      +'<div id="lp-perto"></div>'
    +'</div>'
    +'<div class="lp-search">'
      +'<span class="lp-search-label">Ou busque pelo nome</span>'
      +'<div class="lp-input-wrap">'
        +'<input class="lp-name-input" id="lp-q" type="text" placeholder="Ex: Barbearia Sr. Avilla" autocomplete="off" oninput="onLpInput()">'
      +'</div>'
      +'<div id="lp-res"></div>'
    +'</div>'
    +'<div class="lp-div"><span>ou</span></div>'
    +'<button class="lp-barber-btn" onclick="showAuth(\'login\')">'+svgLock(16)+' Sou barbeiro — acessar painel</button>'
    +'<a class="lp-vender" href="barbeiro.html">Tem uma barbearia? <b>Conheça o Central Barber e teste grátis</b></a>'
    +'<p class="lp-footer">CENTRAL BARBER · Sua barbearia, organizada!</p>'
    +'</div>';
  renderFavoritasLanding();
}

function onLpInput(){
  const q=($i('lp-q').value||'').trim();
  clearTimeout(_lpT);
  const res=$i('lp-res'); if(!res) return;
  if(q.length<2){ res.innerHTML=''; return; }
  res.innerHTML='<div class="lp-results"><div class="lp-searching"><div class="spinner" style="width:18px;height:18px;border-width:2px;"></div> Buscando…</div></div>';
  _lpT=setTimeout(()=>lpSearch(q),400);
}

async function lpSearch(q){
  const ctrl=new AbortController();
  const timer=setTimeout(()=>ctrl.abort(),9000);
  try{
    const r=await fetch(SUPABASE_URL+'/rest/v1/shops?select=id,name,slug,address,barber_name',{
      signal:ctrl.signal,
      headers:{'apikey':REST_KEY,'Authorization':'Bearer '+REST_KEY}
    });
    clearTimeout(timer);
    const res=$i('lp-res'); if(!res) return;
    if(!r.ok) throw new Error('HTTP '+r.status);
    const data=await r.json();
    const found=(data||[]).filter(s=>(s.name||'').toLowerCase().includes(q.toLowerCase())).slice(0,6);
    if(!found.length){ res.innerHTML='<div class="lp-results"><div class="lp-res-empty" style="color:var(--muted)">Nenhuma barbearia encontrada.</div></div>'; return; }
    res.innerHTML='<div class="lp-results">'+found.map(s=>{
      const addr=s.address?'<div class="lp-res-addr">'+sanitize(s.address)+'</div>':'';
      return '<div class="lp-res-item" onclick="goBooking(\''+sanitize(s.slug)+'\')">'
        +'<div><div class="lp-res-name">'+sanitize(s.name)+'</div>'+addr+'</div>'
        +'<span class="lp-res-arrow">→</span></div>';
    }).join('')+'</div>';
  }catch(e){
    clearTimeout(timer);
    const res=$i('lp-res'); if(!res) return;
    const msg=e.name==='AbortError'?'Tempo esgotado. Verifique a conexão.':e.message;
    res.innerHTML='<div class="lp-results"><div class="lp-res-empty" style="color:var(--red);">'+ic('alert',14)+' '+sanitize(msg)+'</div></div>';
  }
}

/* ── AUTH ── */
function showAuth(mode){
  clearOverlays();
  const isSU=mode==='signup';
  document.getElementById('app').innerHTML=
    '<div class="auth-wrap">'
    +'<div class="auth-card">'
      +'<div class="auth-brand"><img src="'+LOGO_B64+'" style="width:64px;height:64px;object-fit:contain;margin:0 auto 8px;display:block;" alt="Central Barber"><h1>CENTRAL <em>BARBER</em></h1><p>'+(isSU?'Crie sua conta e configure sua barbearia':'Acesse o painel da sua barbearia')+'</p></div>'
      +'<div class="auth-tabs">'
        +'<button class="auth-tab '+(isSU?'on':'')+'" onclick="showAuth(\'signup\')" type="button">Criar conta</button>'
        +'<button class="auth-tab '+(!isSU?'on':'')+'" onclick="showAuth(\'login\')" type="button">Entrar</button>'
      +'</div>'
      +(isSU?'<div class="two-col"><div class="fld"><label>Seu nome</label><input id="aname" type="text" placeholder="João Silva" autocomplete="name"></div><div class="fld"><label>WhatsApp</label><input id="aphone" type="tel" placeholder="(37) 99999-0000" autocomplete="tel"></div></div>':'')
      +'<div class="fld"><label>E-mail</label><input id="ae" type="email" placeholder="seu@email.com" autocomplete="email"></div>'
      +'<div class="fld"><label>Senha</label><input id="ap" type="password" placeholder="'+(isSU?'Mínimo 8 caracteres':'Sua senha')+'" autocomplete="'+(isSU?'new-password':'current-password')+'"></div>'
      +(!isSU?'<div style="text-align:right;margin-bottom:12px;margin-top:4px;"><button type="button" style="background:none;border:none;color:var(--gold);font-size:13px;cursor:pointer;text-decoration:underline;touch-action:manipulation;" onclick="showForgot()">Esqueceu a senha?</button></div>':'')
      +(isSU?'<label class="aceite"><input type="checkbox" id="aaceite"> <span>Li e aceito os <a href="termos.html" target="_blank" rel="noopener">Termos de uso</a> e a <a href="privacidade.html" target="_blank" rel="noopener">Política de privacidade</a>.</span></label>':'')
      +'<p id="aerr" class="ferr" style="min-height:18px;margin-bottom:10px;"></p>'
      +'<button class="btn btn-p btn-block" id="abtn" onclick="doAuth(this.dataset.m)" data-m="'+mode+'" type="button">'+(isSU?'Criar conta e configurar barbearia':'Entrar')+'</button>'
    +'</div>'
    +'<div style="text-align:center;margin-top:14px;"><button class="auth-back" onclick="showLanding()" type="button">← Voltar</button></div>'
    +'</div>';
}

const TERMOS_VERSAO='2026-12-08';
async function doAuth(mode){
  const isSU=mode==='signup';
  const email=($i('ae').value||'').trim();
  const pass=$i('ap').value||'';
  const name=isSU?($i('aname')?.value||'').trim():'';
  const phone=isSU?($i('aphone')?.value||'').trim():'';
  const err=$i('aerr'), btn=$i('abtn');
  err.textContent='';
  if(!email||!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)){err.textContent='E-mail inválido.';return;}
  if(pass.length<(isSU?8:6)){err.textContent='Senha mínima: '+(isSU?8:6)+' caracteres.';return;}
  if(isSU&&name.length<2){err.textContent='Digite seu nome.';return;}
  if(isSU&&!($i('aaceite')&&$i('aaceite').checked)){err.textContent='Para criar a conta, aceite os Termos de uso e a Política de privacidade.';return;}
  btn.disabled=true; btn.textContent=isSU?'Criando conta…':'Entrando…';
  try{
    if(isSU){
      const {data,error}=await db.auth.signUp({email,password:pass,options:{data:{full_name:name,phone,aceite_termos:new Date().toISOString(),versao_termos:TERMOS_VERSAO}}});
      if(error) throw error;
      if(!data.session){
        document.getElementById('app').innerHTML='<div class="auth-wrap"><div class="auth-card"><div class="auth-confirm"><h3>'+ic('mail',18)+' Confirme seu e-mail</h3><p>Link enviado para <strong>'+sanitize(email)+'</strong>.<br>Clique nele para ativar sua conta.</p></div><p style="font-size:12px;color:var(--muted);text-align:center;margin-top:14px;">Não recebeu? Verifique o spam ou desative a confirmação em <strong>Supabase → Auth → Settings</strong>.</p></div><div style="text-align:center;margin-top:14px;"><button class="auth-back" onclick="showAuth(\'login\')">Já confirmei → Entrar</button></div></div>';
        return;
      }
      S.session=data.session;
      await loadOwner();
      routeAfterAuth();
    }else{
      const {data,error}=await db.auth.signInWithPassword({email,password:pass});
      if(error) throw error;
      S.session=data.session;
      await loadOwner();
      routeAfterAuth();
    }
  }catch(e){
    const msg=e.message.includes('Invalid login')?'E-mail ou senha incorretos.':e.message.includes('already registered')?'E-mail já cadastrado.':e.message.includes('Email not confirmed')?'E-mail não confirmado. Verifique sua caixa.':sanitize(e.message);
    err.textContent=msg;
    btn.disabled=false; btn.textContent=isSU?'Criar conta e configurar barbearia':'Entrar';
  }
}

function showForgot(){
  clearOverlays();
  document.getElementById('app').innerHTML='<div class="auth-wrap"><div class="auth-card"><div class="auth-brand"><h1>CENTRAL <em>BARBER</em></h1><p>Redefinir senha</p></div><div class="fld"><label>E-mail da conta</label><input id="re" type="email" placeholder="seu@email.com" autocomplete="email"></div><p id="rm" style="font-size:13.5px;min-height:18px;margin-bottom:10px;"></p><button class="btn btn-p btn-block" id="rbtn" onclick="doReset()" type="button">Enviar link de redefinição</button></div><div style="text-align:center;margin-top:14px;"><button class="auth-back" onclick="showAuth(\'login\')">← Voltar</button></div></div>';
}
async function doReset(){
  const email=($i('re').value||'').trim(), msg=$i('rm'), btn=$i('rbtn');
  if(!email){msg.style.color='var(--red)';msg.textContent='Digite o e-mail.';return;}
  btn.disabled=true; btn.textContent='Enviando…';
  const {error}=await db.auth.resetPasswordForEmail(email,{redirectTo:location.origin+location.pathname});
  if(error){msg.style.color='var(--red)';msg.textContent=sanitize(error.message);btn.disabled=false;btn.textContent='Enviar link';return;}
  msg.style.color='var(--green)'; msg.textContent='Link enviado. Verifique seu e-mail.';
}
function showNewPassword(){
  clearOverlays();
  document.getElementById('app').innerHTML='<div class="auth-wrap"><div class="auth-card"><div class="auth-brand"><h1>CENTRAL <em>BARBER</em></h1><p>Criar nova senha</p></div><div class="fld"><label>Nova senha</label><input id="np1" type="password" placeholder="Mínimo 6 caracteres" autocomplete="new-password"></div><div class="fld"><label>Confirmar senha</label><input id="np2" type="password" placeholder="Repita a senha" autocomplete="new-password"></div><p id="npe" class="ferr" style="min-height:18px;margin-bottom:10px;"></p><button class="btn btn-p btn-block" id="npb" onclick="doNewPw()" type="button">Salvar nova senha</button></div></div>';
}
async function doNewPw(){
  const p1=$i('np1').value, p2=$i('np2').value, err=$i('npe'), btn=$i('npb');
  err.textContent='';
  if(p1.length<6){err.textContent='Mínimo 6 caracteres.';return;}
  if(p1!==p2){err.textContent='As senhas não coincidem.';return;}
  btn.disabled=true; btn.textContent='Salvando…';
  const {error}=await db.auth.updateUser({password:p1});
  if(error){err.textContent=sanitize(error.message);btn.disabled=false;btn.textContent='Salvar';return;}
  await db.auth.signOut();
  toastOk('Senha atualizada! Faça login.');
  showAuth('login');
}

/* ── SETUP ── */
let setupSvcs=[];
function showSetup(){
  clearOverlays();
  setupSvcs=[{name:'Corte Tradicional',duration:40,price:35},{name:'Corte + Barba',duration:70,price:60},{name:'Barba Completa',duration:30,price:25}];
  document.getElementById('app').innerHTML=
    '<div class="setup-wrap">'
    +'<div class="setup-head"><img src="'+LOGO_B64+'" style="width:56px;height:56px;object-fit:contain;margin:0 auto 8px;display:block;" alt="Central Barber"><h1>Configure sua barbearia</h1><p>Leva menos de 2 minutos. Você pode editar depois.</p></div>'
    +(S.isAdmin?'<button class="btn btn-g btn-block" style="margin-bottom:16px;" onclick="showOpPicker()" type="button">'+ic('lock',15)+' Entrar como operador</button>':'')
    +'<div class="sec-title">'+ic('home',15)+' Dados da barbearia</div>'
    +'<div class="card" style="margin-bottom:12px;">'
      +'<div class="fld"><label>Nome da barbearia *</label><input id="sname" type="text" placeholder="Ex: Barbearia Sr. Avilla" oninput="onNameI()"></div>'
      +'<div class="fld"><label>Nome do barbeiro</label><input id="sbarber" type="text" placeholder="Ex: Sr. João"></div>'
      +'<div class="two-col" style="margin-bottom:14px;"><div class="fld"><label>WhatsApp</label><input id="swa" type="tel" placeholder="(37) 99999-0000" autocomplete="tel"></div><div class="fld"><label>Instagram</label><input id="sinsta" type="text" placeholder="@suabarbearia"></div></div>'
      +'<div class="fld" style="margin-bottom:0;"><label>Endereço</label><input id="saddr" type="text" placeholder="Rua das Palmeiras, 123 - Centro"></div>'
    +'</div>'
    +'<div class="sec-title">'+ic('link',15)+' Link público</div>'
    +'<div class="card" style="margin-bottom:12px;"><div class="fld" style="margin-bottom:0;"><label>Slug (identificador único) *</label><input id="sslug" type="text" placeholder="ex: sr-avilla" oninput="onSlugI()"><p class="fhint">Link: <strong id="slug-prev" style="color:var(--gold);"></strong></p></div></div>'
    +'<div class="sec-title">'+ic('clock',15)+' Horário padrão</div>'
    +'<div class="card" style="margin-bottom:12px;">'
      +'<div class="two-col" style="margin-bottom:12px;"><div class="fld" style="margin:0;"><label>Abre</label><input id="sopen" type="time" value="09:00"></div><div class="fld" style="margin:0;"><label>Fecha</label><input id="sclose" type="time" value="19:00"></div><div class="fld" style="margin:0;"><label>Almoço início</label><input id="sls" type="time" value="12:00"></div><div class="fld" style="margin:0;"><label>Almoço fim</label><input id="sle" type="time" value="13:30"></div></div>'
      +'<div class="fld" style="margin:0;"><label>Dias fechados</label><div style="display:flex;gap:6px;flex-wrap:wrap;margin-top:6px;" id="days-wrap">'
      +['Dom','Seg','Ter','Qua','Qui','Sex','Sáb'].map((d,i)=>'<button type="button" class="day-btn '+([0,1].includes(i)?'closed':'')+'" data-day="'+i+'" onclick="this.classList.toggle(\'closed\')">'+d+'</button>').join('')
      +'</div><p class="fhint">Vermelho = fechado</p></div>'
    +'</div>'
    +'<div class="sec-title">'+ic('scissors',15)+' Serviços</div>'
    +'<div id="svcedit"></div>'
    +'<button class="add-svc" onclick="addSetupSvc()" type="button">+ Adicionar serviço</button>'
    +'<p id="setup-err" class="ferr" style="margin-top:14px;min-height:18px;"></p>'
    +'<button class="btn btn-p btn-block" style="margin-top:16px;" id="setup-btn" onclick="doSetup()" type="button">Salvar e abrir painel</button>'
    +'<button class="btn btn-g btn-block" style="margin-top:10px;" onclick="db.auth.signOut()" type="button">Sair</button>'
    +'</div>';
  renderSetupSvcs();
}
function onNameI(){ const el=$i('sslug'); if(!el._m) el.value=slugify($i('sname').value); updatePrev(); }
function onSlugI(){ $i('sslug')._m=true; updatePrev(); }
function updatePrev(){ const s=$i('sslug').value; $i('slug-prev').textContent=s?location.origin+location.pathname+'?shop='+s:''; }
function renderSetupSvcs(){
  const ed=$i('svcedit'); if(!ed) return;
  ed.innerHTML='<div class="svc-edit-hdr"><span>Serviço</span><span>Min.</span><span>R$</span><span></span></div>';
  setupSvcs.forEach((sv,i)=>{
    const row=document.createElement('div'); row.className='svc-edit';
    row.innerHTML='<input type="text" placeholder="Nome" value="'+sanitize(sv.name)+'" oninput="setupSvcs['+i+'].name=this.value">'
      +'<input type="number" placeholder="Min" value="'+sv.duration+'" min="5" max="480" oninput="setupSvcs['+i+'].duration=Math.max(5,+this.value)" style="text-align:center;">'
      +'<input type="number" placeholder="R$" value="'+sv.price+'" min="0" step="0.50" oninput="setupSvcs['+i+'].price=Math.max(0,+this.value)" style="text-align:center;">'
      +'<button class="rm-btn" type="button" onclick="setupSvcs.splice('+i+',1);renderSetupSvcs()">×</button>';
    ed.appendChild(row);
  });
}
function addSetupSvc(){ setupSvcs.push({name:'',duration:30,price:30}); renderSetupSvcs(); }
async function doSetup(){
  const name=($i('sname').value||'').trim(), slug=($i('sslug').value||'').replace(/\s/g,'');
  const err=$i('setup-err'), btn=$i('setup-btn');
  err.textContent='';
  if(name.length<2){err.textContent='Digite o nome da barbearia.';return;}
  if(slug.length<2){err.textContent='Slug muito curto (mínimo 2 caracteres).';return;}
  if(!/^[a-z0-9-]+$/.test(slug)){err.textContent='Slug: apenas letras minúsculas, números e hífens.';return;}
  if(!setupSvcs.length){err.textContent='Adicione ao menos um serviço.';return;}
  const invalidSvc=setupSvcs.find(s=>!s.name.trim());
  if(invalidSvc){err.textContent='Preencha o nome de todos os serviços.';return;}
  const closedDays=[...document.querySelectorAll('.day-btn.closed')].map(b=>parseInt(b.dataset.day));
  btn.disabled=true; btn.textContent='Salvando…';
  try{
    const shopData={
      user_id:S.session.user.id, name, slug,
      barber_name:($i('sbarber').value||'').trim()||null,
      whatsapp:($i('swa').value||'').trim()||null,
      instagram:($i('sinsta').value||'').trim()||null,
      address:($i('saddr').value||'').trim()||null,
      open_time:$i('sopen').value, close_time:$i('sclose').value,
      lunch_start:$i('sls').value, lunch_end:$i('sle').value,
      closed_days:closedDays.join(','), slot_interval:30
    };
    const shops=await dbPost('shops',shopData,tok());
    const shop=shops[0]; if(!shop) throw new Error('Erro ao criar barbearia.');
    const scheds=[];
    for(let d=0;d<7;d++) scheds.push({shop_id:shop.id,day_of_week:d,is_open:!closedDays.includes(d),open_time:$i('sopen').value,close_time:$i('sclose').value,lunch_start:$i('sls').value,lunch_end:$i('sle').value});
    await dbPost('schedules',scheds,tok());
    await dbPost('services',setupSvcs.map((s,i)=>({shop_id:shop.id,name:s.name.trim(),duration:s.duration,price:s.price,active:true,sort_order:i})),tok());
    S.shop=shop;
    const sv=await dbGet('services',{'shop_id':'eq.'+shop.id,'order':'sort_order','select':'*'},tok());
    S.svcs=sv||[];
    toastOk('Barbearia criada.');
    showAdmin();
  }catch(e){
    err.textContent=e.message.includes('duplicate')||e.message.includes('unique')?'Slug já em uso. Escolha outro.':sanitize(e.message);
    btn.disabled=false; btn.textContent='Salvar e abrir painel';
  }
}

