/* Novidades da versão e avisos que levam o barbeiro até onde precisa ir.
   - Janela "Novidades" aparece uma vez por aparelho a cada versão nova.
   - Faixa de aviso fica no painel enquanto a localização não estiver marcada.
   - "Ir agora" abre Config, rola até o cartão certo e destaca ele. */

const NOVIDADES_VERSAO='6.0';
const NOVIDADES_KEY='cb_novidades_vistas';

function temLocalizacao(){ return !!(S.shop&&S.shop.latitude!=null&&S.shop.longitude!=null); }
function podeAvisar(){ return !!(S.shop&&S.session&&!S.opMode); }

/* Abre a aba Config e destaca o cartão pedido. */
function irPara(alvo){
  switchTab('config');
  const el=$i(alvo==='geo'?'geo-card':'share-card'); if(!el) return;
  setTimeout(()=>{
    el.scrollIntoView({behavior:'smooth',block:'center'});
    el.classList.remove('destaque'); void el.offsetWidth; el.classList.add('destaque');
    setTimeout(()=>el.classList.remove('destaque'),3200);
  },60);
}

/* Faixa fixa no topo do painel + bolinha na aba Config. */
function atualizarAvisos(){
  const bar=$i('aviso-bar');
  const falta=podeAvisar()&&!temLocalizacao();
  if(bar){
    bar.innerHTML=falta
      ?'<div class="aviso-bar">'+ic('pin',16)
        +'<span><b>Sua barbearia ainda não aparece em "perto de mim".</b> Marque a localização para os clientes te acharem.</span>'
        +'<button type="button" onclick="irPara(\'geo\')">Marcar agora</button></div>'
      :'';
  }
  const tab=document.querySelector('.nav-tab[data-tab="config"]');
  if(tab) tab.classList.toggle('tem-aviso',falta);
}

function mostrarNovidades(){
  if(!podeAvisar()) return;
  let vista=''; try{ vista=localStorage.getItem(NOVIDADES_KEY)||''; }catch(e){}
  if(vista===NOVIDADES_VERSAO) return;
  try{ localStorage.setItem(NOVIDADES_KEY,NOVIDADES_VERSAO); }catch(e){}
  const geoOk=temLocalizacao();
  showModal(
    '<div class="nov-badge">Versão '+NOVIDADES_VERSAO+'</div>'
    +'<h3>Novidades no Central Barber</h3>'
    +'<p class="modal-sub">Três coisas novas para trazer mais clientes. Toque para ir direto.</p>'
    +'<div class="nov-item">'
      +'<div class="nov-ic">'+ic('pin',18)+'</div>'
      +'<div class="nov-txt"><b>Apareça em "Barbearias perto de mim"</b>'
      +'<span>Clientes agora acham barbearias pelo GPS. Marque onde fica a sua.</span>'
      +(geoOk?'<span class="nov-ok">'+ic('check',13)+' Localização já marcada</span>'
             :'<button class="btn btn-p btn-sm" type="button" onclick="irPara(\'geo\')">Marcar localização →</button>')
      +'</div></div>'
    +'<div class="nov-item">'
      +'<div class="nov-ic">'+ic('qr',18)+'</div>'
      +'<div class="nov-txt"><b>QR Code e link para compartilhar</b>'
      +'<span>Imprima um cartaz com QR Code para o balcão e mande seu link pelo WhatsApp.</span>'
      +'<button class="btn btn-g btn-sm" type="button" onclick="irPara(\'share\')">Ver opções →</button>'
      +'</div></div>'
    +'<div class="nov-item">'
      +'<div class="nov-ic">'+ic('heart',18)+'</div>'
      +'<div class="nov-txt"><b>Clientes podem salvar sua barbearia</b>'
      +'<span>Com um toque ela fica na tela inicial do cliente para agendar de novo. Não precisa fazer nada.</span>'
      +'</div></div>'
    +'<div class="modal-footer"><button class="btn btn-g" type="button" onclick="closeModal()">Entendi</button></div>'
  );
}
