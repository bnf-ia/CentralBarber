/* Descobrir: barbearias perto de mim, barbearias salvas e compartilhamento.
   - Salvas: ficam no aparelho do cliente (localStorage); não exige conta.
   - Perto de mim: usa latitude/longitude da tabela shops (sql/001_localizacao.sql).
   - Compartilhar: link, WhatsApp, menu nativo do celular e QR Code para imprimir. */

function linkDaBarbearia(slug){ return location.origin+location.pathname+'?shop='+encodeURIComponent(slug); }

/* ── BARBEARIAS SALVAS ── */
const FAV_KEY='cb_favoritas';
const FAV_MAX=30;

function favListar(){
  try{ const l=JSON.parse(localStorage.getItem(FAV_KEY)||'[]'); return Array.isArray(l)?l.filter(f=>f&&f.slug):[]; }
  catch(e){ return []; }
}
function favGravar(l){ try{ localStorage.setItem(FAV_KEY,JSON.stringify(l.slice(0,FAV_MAX))); }catch(e){} }
function favTem(slug){ return favListar().some(f=>f.slug===slug); }

function favAlternar(){
  const sh=S.bShop; if(!sh) return;
  let l=favListar();
  if(favTem(sh.slug)){
    l=l.filter(f=>f.slug!==sh.slug);
    toast('Barbearia removida das salvas.');
  }else{
    l.unshift({slug:sh.slug,name:sh.name,address:sh.address||'',salvoEm:Date.now()});
    toastOk('Barbearia salva! Ela aparece na tela inicial.');
  }
  favGravar(l);
  favAtualizarBotao();
}

/* Mantém nome e endereço das salvas em dia quando o cliente abre a página. */
function favSincronizar(shop){
  const l=favListar(); const f=l.find(x=>x.slug===shop.slug); if(!f) return;
  f.name=shop.name; f.address=shop.address||''; favGravar(l);
}

function favRemover(slug,ev){
  if(ev) ev.stopPropagation();
  favGravar(favListar().filter(f=>f.slug!==slug));
  renderFavoritasLanding();
}

function favAtualizarBotao(){
  const b=$i('fav-btn'); if(!b||!S.bShop) return;
  const on=favTem(S.bShop.slug);
  b.classList.toggle('on',on);
  b.setAttribute('aria-pressed',on?'true':'false');
  b.setAttribute('aria-label',on?'Barbearia salva':'Salvar barbearia');
}

function renderFavoritasLanding(){
  const box=$i('lp-favs'); if(!box) return;
  const l=favListar();
  if(!l.length){ box.innerHTML=''; return; }
  box.innerHTML='<span class="lp-search-label">'+ic('heart',13)+' Suas barbearias</span>'
    +'<div class="dc-list">'+l.map(f=>
      '<div class="dc-item" onclick="goBooking(\''+sanitize(f.slug)+'\')">'
      +'<div class="dc-main"><div class="lp-res-name">'+sanitize(f.name)+'</div>'
      +(f.address?'<div class="lp-res-addr">'+sanitize(f.address)+'</div>':'')+'</div>'
      +'<button class="dc-x" type="button" title="Remover das salvas" aria-label="Remover das salvas" onclick="favRemover(\''+sanitize(f.slug)+'\',event)">&times;</button>'
      +'<span class="lp-res-arrow">→</span></div>').join('')+'</div>';
}

/* ── PERTO DE MIM ── */
const PERTO_RAIO_KM=50;
const PERTO_MAX=15;

function distanciaKm(lat1,lon1,lat2,lon2){
  const R=6371, rad=x=>x*Math.PI/180;
  const dLat=rad(lat2-lat1), dLon=rad(lon2-lon1);
  const a=Math.sin(dLat/2)**2+Math.cos(rad(lat1))*Math.cos(rad(lat2))*Math.sin(dLon/2)**2;
  return 2*R*Math.asin(Math.sqrt(a));
}
function fmtDist(km){
  if(km<1) return Math.max(50,Math.round(km*1000/50)*50)+' m';
  return (km<10?km.toFixed(1):Math.round(km)).toString().replace('.',',')+' km';
}

function pegarLocalizacao(){
  return new Promise((ok,falha)=>{
    if(!navigator.geolocation){ falha(new Error('Seu navegador não permite localização.')); return; }
    navigator.geolocation.getCurrentPosition(
      p=>ok({lat:p.coords.latitude,lng:p.coords.longitude}),
      e=>falha(new Error(
        e.code===1?'Você não permitiu o acesso à localização. Libere nas configurações do navegador e tente de novo.'
        :e.code===3?'A localização demorou demais. Tente de novo.'
        :'Não foi possível descobrir sua localização.')),
      {enableHighAccuracy:false,timeout:12000,maximumAge:5*60*1000}
    );
  });
}

function colunaLocalizacaoFaltando(msg){ return /latitude|longitude/i.test(String(msg||'')); }

async function buscarPerto(){
  const box=$i('lp-perto'); if(!box) return;
  const msg=(html,cor)=>{ box.innerHTML='<div class="lp-results dc-static"><div class="lp-res-empty"'+(cor?' style="color:'+cor+'"':'')+'>'+html+'</div></div>'; };
  box.innerHTML='<div class="lp-results dc-static"><div class="lp-searching"><div class="spinner" style="width:18px;height:18px;border-width:2px;"></div> Descobrindo sua localização…</div></div>';
  let eu;
  try{ eu=await pegarLocalizacao(); }
  catch(e){ msg(ic('alert',14)+' '+sanitize(e.message),'var(--red)'); return; }
  box.innerHTML='<div class="lp-results dc-static"><div class="lp-searching"><div class="spinner" style="width:18px;height:18px;border-width:2px;"></div> Procurando barbearias…</div></div>';
  try{
    const rows=await dbGet('shops',{
      'select':'id,name,slug,address,barber_name,latitude,longitude',
      'latitude':'not.is.null','longitude':'not.is.null'
    });
    const perto=(rows||[])
      .map(s=>Object.assign({},s,{km:distanciaKm(eu.lat,eu.lng,+s.latitude,+s.longitude)}))
      .filter(s=>isFinite(s.km)&&s.km<=PERTO_RAIO_KM)
      .sort((a,b)=>a.km-b.km)
      .slice(0,PERTO_MAX);
    if(!perto.length){ msg('Nenhuma barbearia cadastrada num raio de '+PERTO_RAIO_KM+' km ainda.'); return; }
    box.innerHTML='<div class="lp-results dc-static">'+perto.map(s=>{
      const rota='https://www.google.com/maps/dir/?api=1&destination='+(+s.latitude)+','+(+s.longitude);
      return '<div class="lp-res-item" onclick="goBooking(\''+sanitize(s.slug)+'\')">'
        +'<div class="dc-main"><div class="lp-res-name">'+sanitize(s.name)+'</div>'
        +(s.address?'<div class="lp-res-addr">'+sanitize(s.address)+'</div>':'')+'</div>'
        +'<div class="dc-side"><span class="dc-dist">'+fmtDist(s.km)+'</span>'
        +'<a class="dc-rota" href="'+rota+'" target="_blank" rel="noopener" onclick="event.stopPropagation()">'+ic('nav',13)+' Rota</a></div>'
        +'</div>';
    }).join('')+'</div>';
  }catch(e){
    if(colunaLocalizacaoFaltando(e.message)) msg('A busca por proximidade ainda está sendo ativada. Busque pelo nome por enquanto.');
    else msg(ic('alert',14)+' '+sanitize(e.message),'var(--red)');
  }
}

/* ── LOCALIZAÇÃO DA BARBEARIA (painel do barbeiro) ── */
function geoCardHTML(){
  const sh=S.shop||{};
  const tem=sh.latitude!=null&&sh.longitude!=null;
  return '<div class="card" style="margin-bottom:14px;" id="geo-card">'
    +'<p style="font-weight:700;margin-bottom:6px;font-size:14px;">'+ic('pin',15)+' Localização no mapa</p>'
    +'<p style="font-size:13px;color:var(--muted);margin-bottom:12px;">Com a localização marcada, sua barbearia aparece para quem busca <b>barbearias perto de mim</b>.</p>'
    +'<div id="geo-status" class="geo-status '+(tem?'ok':'')+'">'+geoStatusHTML(tem?{lat:+sh.latitude,lng:+sh.longitude}:null,false)+'</div>'
    +'<div class="geo-mapa-box"><div id="geo-mapa" class="geo-mapa"></div><div class="geo-pino" aria-hidden="true">'+ic('pin',30)+'</div></div>'
    +'<p class="geo-dica">Arraste o mapa até o alfinete ficar na porta da barbearia. Use + e − para aproximar.</p>'
    +'<div class="geo-acoes">'
      +'<button class="btn btn-g btn-sm" type="button" onclick="geoUsarAtual()">'+ic('nav',14)+' Estou na barbearia agora</button>'
      +'<button class="btn btn-g btn-sm" type="button" onclick="geoPeloEndereco()">'+ic('search',14)+' Achar pelo endereço</button>'
    +'</div>'
    +'<p id="geo-err" class="ferr" style="min-height:18px;"></p>'
    +'<div id="geo-salvar"></div>'
    +'</div>'+(setTimeout(geoMapaIniciar,0),'');
}

/* Mapa arrastável: o alfinete fica parado no centro e o barbeiro move o mapa por baixo. */
const LEAFLET='https://cdn.jsdelivr.net/npm/leaflet@1.9.4/dist/';
let _leaflet=null;
function carregarLeaflet(){
  if(window.L) return Promise.resolve(window.L);
  if(_leaflet) return _leaflet;
  _leaflet=new Promise((ok,falha)=>{
    const css=document.createElement('link'); css.rel='stylesheet'; css.href=LEAFLET+'leaflet.css'; document.head.appendChild(css);
    const js=document.createElement('script'); js.src=LEAFLET+'leaflet.js';
    js.onload=()=>ok(window.L); js.onerror=()=>{ _leaflet=null; falha(new Error('Não foi possível carregar o mapa.')); };
    document.head.appendChild(js);
  });
  return _leaflet;
}
async function geoMapaIniciar(){
  const el=$i('geo-mapa'); if(!el||el._mapa) return;
  let L; try{ L=await carregarLeaflet(); }catch(e){ const box=el.parentNode; if(box) box.style.display='none'; return; }
  if(!document.body.contains(el)||el._mapa) return;
  const sh=S.shop||{}, tem=sh.latitude!=null&&sh.longitude!=null;
  const ini=S.geoTmp||(tem?{lat:+sh.latitude,lng:+sh.longitude}:null);
  const mapa=L.map(el,{zoomControl:true,attributionControl:true,scrollWheelZoom:'center',doubleClickZoom:'center',touchZoom:'center'})
    .setView(ini?[ini.lat,ini.lng]:[-15.8,-47.9],ini?18:4);
  const ruas=L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png',{maxZoom:19,attribution:'© OpenStreetMap'}).addTo(mapa);
  const sat=L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}',{maxZoom:19,attribution:'Imagens © Esri'});
  L.control.layers({'Mapa':ruas,'Satélite':sat},null,{position:'topright'}).addTo(mapa);
  mapa.on('dragend',()=>{ const c=mapa.getCenter(); geoPendente({lat:c.lat,lng:c.lng},true); });
  el._mapa=mapa; S.geoMapa=mapa;
}
function geoMapaIr(p){
  const m=S.geoMapa;
  if(m&&m._container&&document.body.contains(m._container)) m.setView([p.lat,p.lng],Math.max(m.getZoom(),18));
}
function geoStatusHTML(p,pendente){
  if(!p) return 'Localização ainda não marcada.';
  const mapa='https://www.google.com/maps?q='+p.lat+','+p.lng;
  return (pendente?'Local novo marcado. Ajuste no mapa se precisar e salve.':'Localização marcada.')
    +' <a href="'+mapa+'" target="_blank" rel="noopener">Ver no mapa</a>';
}
function geoPendente(p,doMapa){
  S.geoTmp=p;
  if(!doMapa) geoMapaIr(p);
  const st=$i('geo-status'); if(st){ st.className='geo-status pend'; st.innerHTML=geoStatusHTML(p,true); }
  const sv=$i('geo-salvar');
  if(sv) sv.innerHTML='<button class="btn btn-p" id="geo-btn" type="button" onclick="geoSalvar()">Salvar localização</button>';
}
async function geoUsarAtual(){
  if(opGuard()) return;
  const err=$i('geo-err'); if(err) err.textContent='';
  try{ geoPendente(await pegarLocalizacao()); }
  catch(e){ if(err) err.textContent=e.message; }
}
async function geoPeloEndereco(){
  if(opGuard()) return;
  const err=$i('geo-err'); if(err) err.textContent='';
  const end=(($i('caddr')&&$i('caddr').value)||S.shop.address||'').trim();
  if(end.length<5){ if(err) err.textContent='Preencha o endereço completo (rua, número, bairro e cidade) acima.'; return; }
  try{
    const url='https://nominatim.openstreetmap.org/search?format=json&limit=1&countrycodes=br&accept-language=pt-BR&q='+encodeURIComponent(end);
    const r=await fetch(url,{headers:{'Accept':'application/json'}});
    if(!r.ok) throw new Error('HTTP '+r.status);
    const d=await r.json();
    if(!d||!d.length) throw new Error('Endereço não encontrado. Inclua a cidade, ou use "Estou na barbearia agora".');
    geoPendente({lat:+d[0].lat,lng:+d[0].lon});
  }catch(e){ if(err) err.textContent=e.message; }
}
async function geoSalvar(){
  if(opGuard()||!S.geoTmp) return;
  const err=$i('geo-err'), btn=$i('geo-btn');
  if(err) err.textContent='';
  if(btn){ btn.disabled=true; btn.textContent='Salvando…'; }
  try{
    const upd={latitude:+S.geoTmp.lat.toFixed(6),longitude:+S.geoTmp.lng.toFixed(6)};
    await dbPatch('shops',{'id':'eq.'+S.shop.id},upd,tok());
    Object.assign(S.shop,upd); S.geoTmp=null;
    const st=$i('geo-status'); if(st){ st.className='geo-status ok'; st.innerHTML=geoStatusHTML({lat:upd.latitude,lng:upd.longitude},false); }
    const sv=$i('geo-salvar'); if(sv) sv.innerHTML='';
    toastOk('Localização salva!');
    atualizarAvisos();
  }catch(e){
    if(err) err.textContent=colunaLocalizacaoFaltando(e.message)
      ?'O banco ainda não tem os campos de localização. Rode o arquivo sql/001_localizacao.sql no Supabase.'
      :'Erro: '+e.message;
    if(btn){ btn.disabled=false; btn.textContent='Salvar localização'; }
  }
}

/* ── COMPARTILHAR ── */
function textoConvite(shop){ return 'Agende seu horário na '+shop.name+' pelo Central Barber:'; }

function compartilharCardHTML(){
  const link=linkDaBarbearia(S.shop.slug);
  return '<div class="card" style="margin-bottom:14px;" id="share-card">'
    +'<p style="font-weight:700;margin-bottom:6px;font-size:14px;">'+ic('share',15)+' Compartilhar barbearia</p>'
    +'<p style="font-size:13px;color:var(--muted);">Mande o link para os clientes ou imprima o QR Code para deixar no balcão.</p>'
    +'<div class="link-box">'+sanitize(link)+'</div>'
    +'<div class="share-grid">'
      +'<button class="btn btn-p btn-sm" type="button" onclick="compartilhar(S.shop)">'+ic('share',14)+' Compartilhar</button>'
      +'<button class="btn btn-wa btn-sm" type="button" onclick="compartilharWhats(S.shop)">'+ic('message',14)+' WhatsApp</button>'
      +'<button class="btn btn-g btn-sm" type="button" onclick="copyLink(linkDaBarbearia(S.shop.slug))">'+ic('link',14)+' Copiar link</button>'
      +'<button class="btn btn-g btn-sm" type="button" onclick="abrirQR(S.shop)">'+ic('qr',14)+' QR Code</button>'
    +'</div></div>';
}

async function compartilhar(shop){
  const url=linkDaBarbearia(shop.slug);
  if(navigator.share){
    try{ await navigator.share({title:shop.name,text:textoConvite(shop),url}); return; }
    catch(e){ if(e&&e.name==='AbortError') return; }
  }
  copyLink(url);
}
function compartilharWhats(shop){
  const t=textoConvite(shop)+' '+linkDaBarbearia(shop.slug);
  window.open('https://wa.me/?text='+encodeURIComponent(t),'_blank','noopener');
}

/* QR Code: a biblioteca só é baixada quando alguém abre o QR. */
let _qrLib=null;
function carregarQRLib(){
  if(window.qrcode) return Promise.resolve();
  if(_qrLib) return _qrLib;
  _qrLib=new Promise((ok,falha)=>{
    const s=document.createElement('script');
    s.src='https://cdn.jsdelivr.net/npm/qrcode-generator@1.4.4/qrcode.js';
    s.onload=()=>ok(); s.onerror=()=>{ _qrLib=null; falha(new Error('Não foi possível carregar o gerador de QR Code.')); };
    document.head.appendChild(s);
  });
  return _qrLib;
}

/* Desenha um cartaz pronto para imprimir: nome, QR e link. */
function desenharCartazQR(shop){
  const q=qrcode(0,'M'); q.addData(linkDaBarbearia(shop.slug)); q.make();
  const W=1080, H=1350, n=q.getModuleCount();
  const cv=document.createElement('canvas'); cv.width=W; cv.height=H;
  const g=cv.getContext('2d');
  g.fillStyle='#141312'; g.fillRect(0,0,W,H);
  g.fillStyle='#C9A45C'; g.fillRect(0,0,W,14);
  g.textAlign='center';
  g.fillStyle='#C9A45C'; g.font='700 30px Inter, sans-serif';
  g.fillText('AGENDE SEU HORÁRIO',W/2,120);
  g.fillStyle='#F4F1EA';
  let fs=78; g.font=fs+'px "DM Serif Display", serif';
  while(g.measureText(shop.name).width>W-120&&fs>36){ fs-=4; g.font=fs+'px "DM Serif Display", serif'; }
  g.fillText(shop.name,W/2,225);
  const box=760, x0=(W-box)/2, y0=290;
  g.fillStyle='#FFFFFF';
  if(g.roundRect){ g.beginPath(); g.roundRect(x0,y0,box,box,28); g.fill(); } else g.fillRect(x0,y0,box,box);
  const pad=48, cell=Math.floor((box-pad*2)/n), off=(box-cell*n)/2;
  g.fillStyle='#141312';
  for(let r=0;r<n;r++) for(let c=0;c<n;c++) if(q.isDark(r,c)) g.fillRect(x0+off+c*cell,y0+off+r*cell,cell,cell);
  g.fillStyle='#F4F1EA'; g.font='600 34px Inter, sans-serif';
  g.fillText('Aponte a câmera do celular',W/2,y0+box+80);
  g.fillStyle='#ABA49A'; g.font='500 26px Inter, sans-serif';
  const lk=linkDaBarbearia(shop.slug).replace(/^https?:\/\//,'');
  g.fillText(lk.length>52?lk.slice(0,50)+'…':lk,W/2,y0+box+130);
  g.fillStyle='#C9A45C'; g.font='700 22px Inter, sans-serif';
  g.fillText('CENTRAL BARBER',W/2,H-40);
  return cv;
}

async function abrirQR(shop){
  showModal('<h3>QR Code da barbearia</h3><p class="modal-sub">Imprima e deixe no balcão ou no espelho.</p><div id="qr-area" style="text-align:center;">'+skel(1)+'</div><div class="modal-footer"><button class="btn btn-g" type="button" onclick="closeModal()">Fechar</button></div>');
  try{
    await carregarQRLib();
    try{ await document.fonts.ready; }catch(e){}
    const cv=desenharCartazQR(shop);
    const png=cv.toDataURL('image/png');
    const nome='qrcode-'+slugify(shop.slug||shop.name)+'.png';
    const area=$i('qr-area'); if(!area) return;
    area.innerHTML='<img src="'+png+'" alt="QR Code de '+sanitize(shop.name)+'" class="qr-img">'
      +'<div class="share-grid" style="margin-top:14px;">'
      +'<a class="btn btn-p btn-sm" href="'+png+'" download="'+nome+'">Baixar imagem</a>'
      +'<button class="btn btn-g btn-sm" type="button" onclick="imprimirQR()">Imprimir</button></div>';
  }catch(e){
    const area=$i('qr-area'); if(area) area.innerHTML='<p class="ferr">'+sanitize(e.message)+'</p>';
  }
}
function imprimirQR(){
  const img=document.querySelector('#qr-area img'); if(!img) return;
  const w=window.open('','_blank'); if(!w){ toastErr('Permita pop-ups para imprimir.'); return; }
  w.document.write('<!DOCTYPE html><title>QR Code</title><style>@page{margin:10mm}body{margin:0;display:flex;justify-content:center}img{width:100%;max-width:170mm}</style><img src="'+img.src+'" onload="setTimeout(function(){print()},200)">');
  w.document.close();
}
