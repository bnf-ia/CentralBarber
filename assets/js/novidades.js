/* Novidades da versão e avisos que levam o barbeiro até onde precisa ir.
   - Janela "Novidades" aparece uma vez por aparelho a cada versão nova.
   - Faixa de aviso fica no painel enquanto a localização não estiver marcada.
   - "Ir agora" abre a tela certa e destaca o cartão.
   Para a próxima versão: troque NOVIDADES_VERSAO e a lista NOVIDADES. */

const NOVIDADES_VERSAO='7.1';
const NOVIDADES_KEY='cb_novidades_vistas';

/* alvo: cartão em Config (geo, share, vitrine, fidelidade, avisos) ou uma aba (tab:nome). */
const NOVIDADES=[
  {ic:'home',     titulo:'Visual novo, claro ou escuro',  texto:'O app agora segue o tema do celular: se ele troca sozinho entre claro e escuro, o app troca junto. Sua página ganhou foto de capa grande e o botão "Repetir" para o cliente marcar o mesmo serviço de novo.'},
  {ic:'calendar', titulo:'Agenda na tela principal',      texto:'O painel abre direto na agenda. Use o botão "+ Encaixe" para lançar um horário rápido. Serviços, Horários, Relatórios e Config ficam em "Mais".'},
  {ic:'home',     titulo:'Sua página virou uma vitrine',  texto:'Coloque foto de capa, fotos dos cortes e um texto sobre a barbearia. Horários e mapa aparecem sozinhos.', alvo:'vitrine', botao:'Montar vitrine'},
  {ic:'star',     titulo:'Cartão fidelidade',             texto:'Escolha quantos atendimentos valem um prêmio. O app conta sozinho e o cliente acompanha.', alvo:'fidelidade', botao:'Ativar fidelidade'},
  {ic:'star',     titulo:'Avaliações dos clientes',       texto:'Na ficha do agendamento, toque em "Pedir avaliação". As notas aparecem na sua página.', alvo:'tab:avaliacoes', botao:'Ver avaliações'},
  {ic:'bell',     titulo:'Lista de espera e aviso na hora',texto:'Dia lotado? O cliente entra na lista de espera, que aparece na sua agenda. Quando alguém agenda pelo app, o painel toca um bip.', alvo:'avisos', botao:'Ativar avisos'},
  {ic:'refresh',  titulo:'Cliente remarca sozinho',       texto:'Em "Meus agendamentos" o cliente remarca ou cancela, respeitando o seu prazo mínimo.'},
  {ic:'pin',      titulo:'Apareça em "perto de mim"',     texto:'Marque onde fica a barbearia para os clientes te acharem pelo GPS.', alvo:'geo', botao:'Marcar localização', feito:()=>temLocalizacao(), feitoTxt:'Localização já marcada'},
];

function temLocalizacao(){ return !!(S.shop&&S.shop.latitude!=null&&S.shop.longitude!=null); }
function podeAvisar(){ return !!(S.shop&&S.session&&!S.opMode); }

/* Abre a tela certa e destaca o cartão pedido. */
function irPara(alvo){
  if(String(alvo).startsWith('tab:')){ switchTab(alvo.slice(4)); return; }
  switchTab('config');
  const ids={geo:'geo-card',share:'share-card',vitrine:'vitrine-card',fidelidade:'fid-card-cfg',avisos:'avisos-card'};
  const el=$i(ids[alvo]||alvo); if(!el) return;
  setTimeout(()=>{
    el.scrollIntoView({behavior:'smooth',block:'center'});
    el.classList.remove('destaque'); void el.offsetWidth; el.classList.add('destaque');
    setTimeout(()=>el.classList.remove('destaque'),3200);
  },60);
}

/* Faixa fixa no topo do painel + bolinha no "Mais". */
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
  const tab=document.querySelector('.nav-tab[data-tab="mais"]');
  if(tab) tab.classList.toggle('tem-aviso',falta);
}

function mostrarNovidades(){
  if(!podeAvisar()) return;
  let vista=''; try{ vista=localStorage.getItem(NOVIDADES_KEY)||''; }catch(e){}
  if(vista===NOVIDADES_VERSAO) return;
  try{ localStorage.setItem(NOVIDADES_KEY,NOVIDADES_VERSAO); }catch(e){}
  showModal(
    '<div class="nov-badge">Versão '+NOVIDADES_VERSAO+'</div>'
    +'<h3>Novidades no Central Barber</h3>'
    +'<p class="modal-sub">Toque em um item para ir direto.</p>'
    +NOVIDADES.map(n=>{
      const ok=n.feito&&n.feito();
      return '<div class="nov-item"><div class="nov-ic">'+ic(n.ic,18)+'</div>'
        +'<div class="nov-txt"><b>'+n.titulo+'</b><span>'+n.texto+'</span>'
        +(ok?'<span class="nov-ok">'+ic('check',13)+' '+n.feitoTxt+'</span>'
          :n.alvo?'<button class="btn btn-g btn-sm" type="button" onclick="irPara(\''+n.alvo+'\')">'+n.botao+' →</button>':'')
        +'</div></div>';
    }).join('')
    +'<div class="modal-footer"><button class="btn btn-p" type="button" onclick="closeModal()">Entendi</button></div>'
  );
}
