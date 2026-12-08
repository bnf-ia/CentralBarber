/* Métricas de uso (só contagens, sem dado pessoal). Alimentam o painel master (admin.html).
   Falhas aqui nunca atrapalham o app: tudo é silencioso. */

function _uma_vez_por_sessao(chave){
  try{ if(sessionStorage.getItem(chave)) return false; sessionStorage.setItem(chave,'1'); }catch(e){}
  return true;
}

/* Cliente abriu a página de uma barbearia. */
function registrarVisita(shopId){
  if(!shopId||!_uma_vez_por_sessao('cb_visita_'+shopId)) return;
  if(S.session&&S.shop&&S.shop.id===shopId) return; /* o próprio barbeiro olhando a página não conta */
  _db('POST','rpc/registrar_visita',{},{p_shop:shopId},null,'return=minimal').catch(()=>{});
}

/* Barbeiro abriu o próprio painel (modo operador não conta). */
function registrarAcessoPainel(){
  if(!S.session||S.opMode||!S.shop||S.shop.user_id!==S.session.user.id) return;
  if(!_uma_vez_por_sessao('cb_painel_'+S.shop.id)) return;
  _db('POST','rpc/registrar_acesso_painel',{},{},tok(),'return=minimal').catch(()=>{});
}
