/* Checagem de versão e inicialização. Carregar por último. */
/* ── CHECAGEM DE VERSAO ──
   O painel roda no celular do barbeiro com a aba aberta por dias.
   Aqui a pagina publicada e relida sem cache e a versao comparada
   com a que esta em memoria. Diferente = aviso e recarga forcada. */
async function checarVersao(){
  if(location.protocol!=='http:'&&location.protocol!=='https:') return;
  if($i('ver-bar')) return;
  try{
    /* Range pega so o inicio do arquivo. A versao esta na <meta> do
       <head>, entao 2 KB bastam em vez dos ~220 KB da pagina toda.
       Se o servidor ignorar o Range, o match continua funcionando. */
    const r=await fetch(location.pathname+'?v='+Date.now(),{cache:'no-store',headers:{'Range':'bytes=0-2047'}});
    if(!r.ok&&r.status!==206) return;
    const txt=await r.text();
    const m=txt.match(/name="app-version"\s+content="([^"]+)"/)||txt.match(/APP_VERSION\s*=\s*'([^']+)'/);
    if(!m||m[1]===APP_VERSION) return;
    const bar=document.createElement('div');
    bar.id='ver-bar';
    bar.innerHTML='<span>Nova versão disponível ('+sanitize(m[1])+'). Você está na '+sanitize(APP_VERSION)+'.</span>'
      +'<button type="button" onclick="recarregarForcado()">Atualizar agora</button>';
    document.body.appendChild(bar);
    document.body.classList.add('has-ver-bar');
  }catch(e){}
}
function recarregarForcado(){
  try{
    if(window.caches&&caches.keys) caches.keys().then(ks=>ks.forEach(k=>caches.delete(k)));
  }catch(e){}
  location.replace(location.pathname+'?r='+Date.now()+location.hash);
}
document.addEventListener('visibilitychange',()=>{ if(!document.hidden) checarVersao(); });
setInterval(checarVersao,15*60*1000);
setTimeout(checarVersao,4000);

/* ── INIT ── */

/* -- LANDING MEUS AGENDAMENTOS -- */
init();
