/* Painel do barbeiro (v7): menu "Mais", avaliações, lista de espera,
   cartão fidelidade, pedido de avaliação, aviso ao vivo de novo agendamento
   e configurações da vitrine (capa, galeria, sobre) e da fidelidade. */

/* ── MENU "MAIS" ── */
const MAIS_ITENS=[
  {tab:'services',   ic:'scissors', nome:'Serviços',     desc:'Preços e duração'},
  {tab:'avail',      ic:'clock',    nome:'Horários',     desc:'Dias, horários e bloqueios'},
  {tab:'relatorios', ic:'chart',    nome:'Relatórios',   desc:'Faturamento e análise do mês'},
  {tab:'avaliacoes', ic:'star',     nome:'Avaliações',   desc:'O que os clientes dizem'},
  {tab:'plano',      ic:'money',    nome:'Meu plano',    desc:'Assinatura e pagamento'},
  {tab:'config',     ic:'home',     nome:'Configurações',desc:'Vitrine, link, QR Code, fidelidade e localização'},
];
function abrirMais(){
  const falta=typeof temLocalizacao==='function'&&!S.opMode&&!temLocalizacao();
  showModal('<h3>Mais</h3>'
    +'<div class="mais-lista">'+MAIS_ITENS.map(m=>
      '<button type="button" class="mais-item'+(S.tab===m.tab?' on':'')+'" onclick="switchTab(\''+m.tab+'\')">'
      +'<span class="mais-ic">'+ic(m.ic,18)+'</span><span class="mais-txt"><b>'+m.nome+(m.tab==='config'&&falta?' <i class="mais-dot"></i>':'')+'</b><small>'+m.desc+'</small></span>'+ic('chevron',15)+'</button>').join('')+'</div>'
    +'<div class="modal-footer"><button class="btn btn-g" type="button" onclick="closeModal()">Fechar</button></div>');
}

/* ── AVALIAÇÕES (aba) ── */
async function renderAvaliacoesPainel(){
  const b=$i('admin-body'); if(!b) return;
  b.innerHTML='<div class="sec-title">'+ic('star',15)+' Avaliações</div><div id="av-lista">'+skel(3)+'</div>';
  try{
    const l=await dbGet('avaliacoes',{'shop_id':'eq.'+S.shop.id,'order':'criado_em.desc','limit':200,'select':'id,nota,comentario,nome,oculta,criado_em'},tok())||[];
    const box=$i('av-lista'); if(!box) return;
    if(!l.length){ box.innerHTML='<div class="empty">'+ic('star',22)+'<br>Nenhuma avaliação ainda.<br><small>Depois do atendimento, abra a ficha do agendamento e toque em <b>Pedir avaliação</b>.</small></div>'; return; }
    const vis=l.filter(a=>!a.oculta), media=vis.length?vis.reduce((s,a)=>s+a.nota,0)/vis.length:0;
    const dist=[5,4,3,2,1].map(n=>({n,q:vis.filter(a=>a.nota===n).length}));
    box.innerHTML='<div class="card av-resumo"><div class="vt-nota"><b>'+fmtNota(media)+'</b><div>'+estrelas(media,18)+'<small>'+vis.length+' avaliações visíveis</small></div></div>'
      +dist.map(d=>'<div class="av-dist"><span>'+d.n+'★</span><div><i style="width:'+(vis.length?d.q/vis.length*100:0)+'%"></i></div><span class="mono">'+d.q+'</span></div>').join('')+'</div>'
      +l.map(a=>'<div class="vt-com'+(a.oculta?' oculta':'')+'"><div>'+estrelas(a.nota,12)+' <b>'+sanitize(a.nome||'Cliente')+'</b> <small>'+fDate(a.criado_em.slice(0,10))+'</small></div>'
        +(a.comentario?'<p>'+sanitize(a.comentario)+'</p>':'')
        +(S.opMode?'':'<button class="av-ocultar" type="button" onclick="ocultarAvaliacao(\''+a.id+'\','+(!a.oculta)+')">'+(a.oculta?'Mostrar na página':'Ocultar da página')+'</button>')+'</div>').join('');
  }catch(e){ const box=$i('av-lista'); if(box) box.innerHTML='<div class="empty">'+ic('alert',15)+' '+sanitize(e.message)+'</div>'; }
}
async function ocultarAvaliacao(id,oculta){
  if(opGuard()) return;
  try{ await dbPatch('avaliacoes',{'id':'eq.'+id},{oculta},tok()); toastOk(oculta?'Avaliação ocultada.':'Avaliação visível na página.'); renderAvaliacoesPainel(); }
  catch(e){ toastErr('Erro: '+e.message); }
}

/* Botão na ficha do agendamento: manda o link de avaliação pelo WhatsApp. */
function botaoPedirAvaliacao(a){
  if(S.opMode||!a||a.status==='cancelled'||a.attendance==='no_show'||!a.phone) return '';
  if(new Date((a.date||S.aDate)+'T'+(a.time||'00:00')+':00')>new Date()) return '';
  const link=linkDaBarbearia(S.shop.slug)+'&avaliar='+a.id;
  const msg='Oi '+String(a.name||'').split(' ')[0]+'! Obrigado pela visita na '+S.shop.name+'. Pode avaliar seu atendimento? Leva 10 segundos: '+link;
  return '<a class="btn btn-g btn-block" style="margin-bottom:8px;text-decoration:none;" target="_blank" rel="noopener" href="https://wa.me/'+fmtWA(a.phone)+'?text='+encodeURIComponent(msg)+'">'+ic('star',16)+' Pedir avaliação</a>';
}

/* ── LISTA DE ESPERA (dentro da agenda) ── */
async function esperaCarregar(ds){
  const box=$i('a-espera'); if(!box) return;
  try{
    const l=await dbGet('lista_espera',{'shop_id':'eq.'+S.shop.id,'date':'eq.'+ds,'order':'criado_em','select':'id,nome,phone,avisado_em,service_id'},tok())||[];
    if($i('a-date')&&$i('a-date').value!==ds) return;
    if(!l.length){ box.innerHTML=''; return; }
    box.innerHTML='<div class="espera-box"><div class="espera-hd">'+ic('bell',15)+' Lista de espera <span class="badge">'+l.length+'</span></div>'
      +l.map(e=>{ const sv=(S.svcs||[]).find(s=>s.id===e.service_id);
        return '<div class="espera-item"><div><b>'+sanitize(e.nome)+'</b><small>'+sanitize(e.phone)+(sv?' · '+sanitize(sv.name):'')+(e.avisado_em?' · avisado':'')+'</small></div>'
        +(S.opMode?'':'<div class="espera-acts"><button class="btn btn-wa btn-sm" type="button" onclick="esperaAvisar(\''+e.id+'\')">Avisar</button><button class="btn btn-g btn-sm" type="button" title="Remover" onclick="esperaRemover(\''+e.id+'\')">×</button></div>')+'</div>'; }).join('')
      +'</div>';
    S.espera=l;
  }catch(e){ box.innerHTML=''; }
}
async function esperaAvisar(id){
  const e=(S.espera||[]).find(x=>x.id===id); if(!e) return;
  const msg='Oi '+e.nome.split(' ')[0]+'! Vagou um horário na '+S.shop.name+' em '+fDate(S.aDate)+'. Quer agendar? '+linkDaBarbearia(S.shop.slug);
  window.open('https://wa.me/'+fmtWA(e.phone)+'?text='+encodeURIComponent(msg),'_blank','noopener');
  try{ await dbPatch('lista_espera',{'id':'eq.'+id},{avisado_em:new Date().toISOString()},tok()); esperaCarregar(S.aDate); }catch(err){}
}
async function esperaRemover(id){
  if(opGuard()) return;
  try{ await dbDel('lista_espera',{'id':'eq.'+id},tok()); esperaCarregar(S.aDate); }catch(e){ toastErr('Erro: '+e.message); }
}
/* Depois de cancelar: se tem gente esperando nesse dia, oferece avisar. */
async function esperaAposCancelar(apptId){
  try{
    const a=await dbGet('appointments',{'id':'eq.'+apptId,'select':'date'},tok());
    const ds=a&&a[0]&&a[0].date; if(!ds) return;
    const l=await dbGet('lista_espera',{'shop_id':'eq.'+S.shop.id,'date':'eq.'+ds,'avisado_em':'is.null','select':'id'},tok())||[];
    if(!l.length) return;
    showModal('<h3>'+ic('bell',18)+' Horário liberado</h3><p class="modal-sub">'+l.length+' pessoa'+(l.length>1?'s estão':' está')+' na lista de espera de '+fDate(ds)+'.</p>'
      +'<div class="modal-footer"><button class="btn btn-g" type="button" onclick="closeModal()">Depois</button><button class="btn btn-p" type="button" onclick="closeModal();S.aDate=\''+ds+'\';switchTab(\'agenda\');">Ver lista de espera</button></div>');
  }catch(e){}
}

/* ── FIDELIDADE (ficha do cliente) ── */
async function fidPainelCarregar(phone){
  const box=$i('cli-fid'); if(!box||!phone||S.shop.fidelidade_meta==null) return;
  try{
    const f=await _db('POST','rpc/fidelidade_cliente',{},{p_shop:S.shop.id,p_phone:phone},tok());
    if(!f||!f.ativo){ box.innerHTML=''; return; }
    const completo=f.saldo>=f.meta;
    box.innerHTML='<div class="fid-mini">'+ic('star',14)+' Fidelidade: <b>'+Math.min(f.saldo,f.meta)+'/'+f.meta+'</b>'
      +(completo?' · <span style="color:var(--gold);font-weight:700;">ganhou '+sanitize(f.premio||'o prêmio')+'</span>'
        +(S.opMode?'':' <button class="btn btn-p btn-sm" type="button" onclick="fidResgatar(\''+sanitize(phone)+'\')">Entregar prêmio</button>'):'')
      +(f.resgates?'<small> · '+f.resgates+' prêmio'+(f.resgates>1?'s':'')+' já entregue'+(f.resgates>1?'s':'')+'</small>':'')+'</div>';
  }catch(e){ box.innerHTML=''; }
}
async function fidResgatar(phone){
  if(opGuard()) return;
  try{ await _db('POST','rpc/fidelidade_resgatar',{},{p_shop:S.shop.id,p_phone:phone},tok()); toastOk('Prêmio entregue. O cartão recomeça do zero.'); fidPainelCarregar(phone); }
  catch(e){ toastErr('Erro: '+e.message); }
}

/* ── AVISO AO VIVO DE NOVO AGENDAMENTO ── */
let _aoVivo=null;
function iniciarAoVivo(){
  if(_aoVivo||S.opMode||!S.shop||!db.channel) return;
  try{
    _aoVivo=db.channel('agenda-'+S.shop.id)
      .on('postgres_changes',{event:'INSERT',schema:'public',table:'appointments',filter:'shop_id=eq.'+S.shop.id},p=>novoAgendamentoAoVivo(p.new))
      .subscribe();
  }catch(e){ _aoVivo=null; }
}
function pararAoVivo(){ try{ if(_aoVivo) db.removeChannel(_aoVivo); }catch(e){} _aoVivo=null; }
function novoAgendamentoAoVivo(a){
  if(!a||a.origem!=='app') return; /* o que o próprio barbeiro lança não precisa de aviso */
  const txt=String(a.name||'Cliente').split(' ')[0]+' agendou '+(a.service_name||'')+' · '+fDate(a.date).split(' ')[0]+' às '+a.time;
  toast('🔔 Novo: '+txt,'ok',7000);
  bip();
  try{
    if('Notification' in window&&Notification.permission==='granted'&&document.hidden)
      new Notification('Novo agendamento · '+S.shop.name,{body:txt,tag:'cb-'+a.id});
  }catch(e){}
  if(S.tab==='agenda'&&S.aDate===a.date) renderAgenda();
  else if(S.tab==='dashboard') renderDashboard();
}
function bip(){
  try{
    const c=new (window.AudioContext||window.webkitAudioContext)(), o=c.createOscillator(), g=c.createGain();
    o.connect(g); g.connect(c.destination); o.frequency.value=880; g.gain.setValueAtTime(.08,c.currentTime);
    g.gain.exponentialRampToValueAtTime(.0001,c.currentTime+.5); o.start(); o.stop(c.currentTime+.5);
  }catch(e){}
}
function avisosCardHTML(){
  const sup='Notification' in window, st=sup?Notification.permission:'denied';
  return '<div class="card" style="margin-bottom:14px;" id="avisos-card"><p style="font-weight:700;margin-bottom:6px;font-size:14px;">'+ic('bell',15)+' Aviso de novo agendamento</p>'
    +'<p style="font-size:13px;color:var(--muted);margin-bottom:12px;">Quando um cliente agenda pelo app, o painel toca um bip e mostra o aviso na hora. Com a permissão abaixo, o aviso aparece mesmo com o painel em segundo plano (com a aba aberta).</p>'
    +(st==='granted'?'<div class="geo-status ok">Avisos do navegador ativados.</div>'
      :st==='denied'?'<div class="geo-status">Avisos do navegador bloqueados. Libere nas configurações do navegador.</div>'
      :'<button class="btn btn-g btn-sm" type="button" onclick="pedirPermissaoAvisos()">'+ic('bell',14)+' Ativar avisos do navegador</button>')
    +'</div>';
}
async function pedirPermissaoAvisos(){ try{ await Notification.requestPermission(); }catch(e){} renderConfig(); }

/* ── CONFIGURAÇÕES: VITRINE ── */
const GALERIA_MAX=8;
function vitrineCardHTML(){
  const sh=S.shop, gal=Array.isArray(sh.galeria)?sh.galeria:[];
  return '<div class="card" style="margin-bottom:14px;" id="vitrine-card">'
    +'<p style="font-weight:700;margin-bottom:6px;font-size:14px;">'+ic('home',15)+' Vitrine da barbearia</p>'
    +'<p style="font-size:13px;color:var(--muted);margin-bottom:12px;">Foto de capa, fotos dos cortes e um texto aparecem na sua página de agendamento.</p>'
    +'<label class="lbl">Foto de capa</label>'
    +'<div class="capa-prev"'+(sh.capa_url?' style="background-image:url(\''+encodeURI(sh.capa_url)+'\')"':'')+'>'+(sh.capa_url?'':'<span>Sem capa</span>')+'</div>'
    +'<div class="geo-acoes" style="margin:8px 0 14px;"><label class="btn btn-g btn-sm">'+ic('plus',14)+' '+(sh.capa_url?'Trocar capa':'Enviar capa')+'<input type="file" accept="image/*" hidden onchange="vitrineEnviar(this,\'capa\')"></label>'
    +(sh.capa_url?'<button class="btn btn-g btn-sm" type="button" onclick="vitrineRemoverCapa()">Remover</button>':'')+'</div>'
    +'<label class="lbl">Fotos dos cortes ('+gal.length+'/'+GALERIA_MAX+')</label>'
    +'<div class="gal-edit">'+gal.map((u,i)=>'<div class="gal-th"><img src="'+encodeURI(u)+'" alt=""><button type="button" onclick="vitrineRemoverFoto('+i+')" aria-label="Remover foto">×</button></div>').join('')
    +(gal.length<GALERIA_MAX?'<label class="gal-add">'+ic('plus',20)+'<input type="file" accept="image/*" multiple hidden onchange="vitrineEnviar(this,\'galeria\')"></label>':'')+'</div>'
    +'<div class="fld" style="margin-top:14px;"><label>Sobre a barbearia</label><textarea id="vt-sobre" maxlength="600" rows="3" placeholder="Ex.: Barbearia clássica no centro, com cerveja gelada e sinuca.">'+sanitize(sh.sobre||'')+'</textarea></div>'
    +'<p id="vt-err" class="ferr" style="min-height:18px;"></p>'
    +'<button class="btn btn-p btn-sm" type="button" onclick="vitrineSalvarSobre()">Salvar texto</button>'
    +'</div>';
}
/* Reduz a foto no próprio celular antes de enviar (máx. 1600 px, JPEG). */
function reduzirImagem(file,max){
  return new Promise((ok,falha)=>{
    const img=new Image(), url=URL.createObjectURL(file);
    img.onload=()=>{
      const k=Math.min(1,max/Math.max(img.width,img.height));
      const cv=document.createElement('canvas'); cv.width=Math.round(img.width*k); cv.height=Math.round(img.height*k);
      cv.getContext('2d').drawImage(img,0,0,cv.width,cv.height);
      URL.revokeObjectURL(url);
      cv.toBlob(b=>b?ok(b):falha(new Error('Não foi possível processar a foto.')),'image/jpeg',.82);
    };
    img.onerror=()=>{ URL.revokeObjectURL(url); falha(new Error('Arquivo não é uma imagem válida.')); };
    img.src=url;
  });
}
async function vitrineEnviar(input,tipo){
  if(opGuard()) return;
  const err=$i('vt-err'); if(err) err.textContent='';
  const arquivos=[...(input.files||[])]; if(!arquivos.length) return;
  const gal=Array.isArray(S.shop.galeria)?[...S.shop.galeria]:[];
  const lista=tipo==='capa'?arquivos.slice(0,1):arquivos.slice(0,GALERIA_MAX-gal.length);
  toast('Enviando '+lista.length+' foto'+(lista.length>1?'s':'')+'…');
  try{
    const urls=[];
    for(const f of lista){
      const blob=await reduzirImagem(f,tipo==='capa'?1800:1400);
      const path=S.shop.id+'/'+tipo+'-'+Date.now()+'-'+Math.random().toString(36).slice(2,7)+'.jpg';
      const {error}=await db.storage.from('barbearias').upload(path,blob,{contentType:'image/jpeg',upsert:false,cacheControl:'31536000'});
      if(error) throw error;
      urls.push(db.storage.from('barbearias').getPublicUrl(path).data.publicUrl);
    }
    const upd=tipo==='capa'?{capa_url:urls[0]}:{galeria:gal.concat(urls)};
    await dbPatch('shops',{'id':'eq.'+S.shop.id},upd,tok());
    Object.assign(S.shop,upd);
    toastOk(tipo==='capa'?'Capa atualizada!':'Fotos adicionadas!');
    renderConfig(); setTimeout(()=>{ const c=$i('vitrine-card'); if(c) c.scrollIntoView({block:'center'}); },50);
  }catch(e){ if(err) err.textContent='Erro ao enviar: '+(e.message||e); }
}
function caminhoDaUrl(u){ const m=String(u||'').match(/\/barbearias\/(.+)$/); return m?decodeURIComponent(m[1]):null; }
async function vitrineRemoverFoto(i){
  if(opGuard()) return;
  const gal=[...(S.shop.galeria||[])], u=gal.splice(i,1)[0];
  try{
    await dbPatch('shops',{'id':'eq.'+S.shop.id},{galeria:gal},tok()); S.shop.galeria=gal;
    const p=caminhoDaUrl(u); if(p) db.storage.from('barbearias').remove([p]).catch(()=>{});
    renderConfig();
  }catch(e){ toastErr('Erro: '+e.message); }
}
async function vitrineRemoverCapa(){
  if(opGuard()) return;
  const u=S.shop.capa_url;
  try{
    await dbPatch('shops',{'id':'eq.'+S.shop.id},{capa_url:null},tok()); S.shop.capa_url=null;
    const p=caminhoDaUrl(u); if(p) db.storage.from('barbearias').remove([p]).catch(()=>{});
    renderConfig();
  }catch(e){ toastErr('Erro: '+e.message); }
}
async function vitrineSalvarSobre(){
  if(opGuard()) return;
  const v=($i('vt-sobre').value||'').trim()||null;
  try{ await dbPatch('shops',{'id':'eq.'+S.shop.id},{sobre:v},tok()); S.shop.sobre=v; toastOk('Texto salvo!'); }
  catch(e){ const err=$i('vt-err'); if(err) err.textContent='Erro: '+e.message; }
}

/* ── CONFIGURAÇÕES: FIDELIDADE ── */
function fidelidadeCardHTML(){
  const sh=S.shop, on=sh.fidelidade_meta!=null;
  return '<div class="card" style="margin-bottom:14px;" id="fid-card-cfg">'
    +'<p style="font-weight:700;margin-bottom:6px;font-size:14px;">'+ic('star',15)+' Cartão fidelidade</p>'
    +'<p style="font-size:13px;color:var(--muted);margin-bottom:12px;">Conta sozinho os atendimentos de cada cliente (pelo telefone). O cliente vê o progresso em "Meus agendamentos".</p>'
    +'<label class="sw"><input type="checkbox" id="fid-on" '+(on?'checked':'')+' onchange="$i(\'fid-campos\').style.display=this.checked?\'\':\'none\'"><span></span> Ativar cartão fidelidade</label>'
    +'<div id="fid-campos" style="margin-top:12px;'+(on?'':'display:none;')+'">'
      +'<div class="two-col"><div class="fld"><label>Atendimentos para ganhar</label><input id="fid-meta" type="number" min="2" max="50" value="'+(sh.fidelidade_meta||10)+'"></div>'
      +'<div class="fld"><label>Prêmio</label><input id="fid-premio" type="text" maxlength="60" value="'+sanitize(sh.fidelidade_premio||'1 corte grátis')+'"></div></div>'
    +'</div>'
    +'<p id="fid-err" class="ferr" style="min-height:18px;"></p>'
    +'<button class="btn btn-p btn-sm" type="button" onclick="fidSalvarConfig()">Salvar fidelidade</button></div>';
}
async function fidSalvarConfig(){
  if(opGuard()) return;
  const on=$i('fid-on').checked, err=$i('fid-err'); err.textContent='';
  const meta=parseInt($i('fid-meta').value,10), premio=($i('fid-premio').value||'').trim();
  if(on&&(!(meta>=2&&meta<=50))){ err.textContent='Use de 2 a 50 atendimentos.'; return; }
  if(on&&premio.length<2){ err.textContent='Descreva o prêmio.'; return; }
  const upd=on?{fidelidade_meta:meta,fidelidade_premio:premio}:{fidelidade_meta:null};
  try{ await dbPatch('shops',{'id':'eq.'+S.shop.id},upd,tok()); Object.assign(S.shop,upd); toastOk(on?'Cartão fidelidade ativado!':'Cartão fidelidade desligado.'); }
  catch(e){ err.textContent='Erro: '+e.message; }
}
