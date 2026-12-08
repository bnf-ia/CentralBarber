/* Produtos, estoque e vendas. */
/* ── PRODUTOS E VENDAS ──────────────────────────────────────────
   O barbeiro cadastra o produto, o estoque baixa sozinho a cada
   venda e o estorno devolve a quantidade. Toda escrita passa por
   RPC: assim a baixa e a gravacao acontecem juntas e o dono da
   loja e conferido no banco, nao so na tela. */

function stkTag(p){
  if(p.stock<=0) return '<span class="stk stk-out">esgotado</span>';
  if(p.stock<=(p.min_stock||0)) return '<span class="stk stk-low">'+p.stock+' un &middot; baixo</span>';
  return '<span class="stk stk-ok">'+p.stock+' un</span>';
}

async function ensureProducts(force){
  if(!force && S.prods && S.prods.length) return S.prods;
  S.prodsErr=null;
  try{
    const rows=await dbGet('products',{'shop_id':'eq.'+S.shop.id,'order':'active.desc,sort_order,name','select':'*'},tok());
    S.prods=rows||[];
  }catch(e){ S.prods=[]; S.prodsErr=e.message; }
  return S.prods;
}

async function renderProducts(){
  const b=$i('admin-body'); if(!b) return;
  b.innerHTML=skel(4,'sk-card');
  const [prods,vendas]=await Promise.all([
    ensureProducts(true),
    dbGet('product_sales',{'shop_id':'eq.'+S.shop.id,'cancelled_at':'is.null','order':'sold_at.desc','limit':'40','select':'*'},tok()).catch(()=>[]),
  ]);
  if(!b.isConnected) return;
  S.vendas=vendas||[];

  if(S.prodsErr){
    b.innerHTML='<div class="empty">'+ic('alert',20)+'<br>Não consegui carregar os produtos.'
      +'<div style="font-size:12px;color:var(--subtle);margin-top:6px;">'+sanitize(S.prodsErr)+'</div>'
      +'<div style="font-size:13px;margin-top:12px;">Rode o arquivo <b>produtos_v53.sql</b> no Supabase para criar as tabelas.</div>'
      +'<button class="btn btn-g" style="margin-top:14px;" onclick="renderProducts()" type="button">Tentar novamente</button></div>';
    return;
  }

  const tod=today();
  const hoje=S.vendas.filter(v=>v.sold_date===tod);
  const hojeR=hoje.reduce((s,v)=>s+Number(v.total||0),0);
  const hojeQ=hoje.reduce((s,v)=>s+Number(v.qty||0),0);
  const mes=S.vendas.filter(v=>(v.sold_date||'').slice(0,7)===tod.slice(0,7));
  const mesR=mes.reduce((s,v)=>s+Number(v.total||0),0);
  const alerta=prods.filter(p=>p.active&&p.stock<=(p.min_stock||0));

  let list;
  if(!prods.length){
    list='<div class="empty">'+ic('box',22)+'<br>Nenhum produto cadastrado.'
      +'<div style="font-size:12px;color:var(--subtle);margin-top:6px;">Pomada, bebida, lâmina &mdash; o que você vende no balcão.</div></div>';
  } else {
    list=prods.map(p=>'<div class="prod-row'+(p.active?'':' off')+'">'
      +'<div class="prod-main">'
        +'<div class="prod-name">'+sanitize(p.name)+(p.active?'':' <span style="font-size:11px;color:var(--subtle);font-weight:400;">(inativo)</span>')+'</div>'
        +'<div class="prod-sub"><span class="prod-price">'+fPrice(p.price)+'</span>'+stkTag(p)+'</div>'
      +'</div>'
      +(S.opMode?'':'<div class="prod-acts">'
        +'<button class="btn btn-p btn-sm"'+((p.stock<=0||!p.active)?' disabled style="opacity:.35;"':'')+' onclick="openVendaModal({prodId:\''+p.id+'\'})" type="button">Vender</button>'
        +'<button class="btn btn-g btn-sm" title="Repor estoque" onclick="openEstoqueModal(\''+p.id+'\')" type="button">'+ic('plus',14)+'</button>'
        +'<button class="btn btn-g btn-sm" title="Editar" onclick="openProdModal(\''+p.id+'\')" type="button">'+ic('edit',14)+'</button>'
      +'</div>')
    +'</div>').join('');
  }

  let sales;
  if(!S.vendas.length){
    sales='<div class="empty" style="padding:20px;">Nenhuma venda registrada ainda.</div>';
  } else {
    sales=S.vendas.slice(0,15).map(v=>'<div class="sale-row">'
      +'<div style="min-width:0;">'
        +'<div style="font-weight:600;font-size:13.5px;">'+sanitize(v.product_name)+(v.qty>1?' <span style="color:var(--muted);">&times;'+v.qty+'</span>':'')+'</div>'
        +'<div style="font-size:11.5px;color:var(--muted);margin-top:2px;">'
          +new Date(v.sold_at).toLocaleString('pt-BR',{day:'2-digit',month:'2-digit',hour:'2-digit',minute:'2-digit'})
          +(v.client_name?' &middot; '+sanitize(v.client_name):'')
          +(v.appointment_id?' &middot; <span style="color:var(--gold);">agendamento</span>':'')
        +'</div>'
      +'</div>'
      +'<div style="display:flex;align-items:center;gap:10px;flex-shrink:0;">'
        +'<b style="color:var(--gold);white-space:nowrap;">'+fPrice(v.total)+'</b>'
        +(S.opMode?'':'<button class="btn btn-r btn-sm" onclick="cancelarVenda(\''+v.id+'\')" type="button">Estornar</button>')
      +'</div></div>').join('');
  }

  b.innerHTML=
    '<div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-bottom:18px;">'
      +'<div style="background:rgba(199,154,74,.06);border:1.5px solid rgba(199,154,74,.25);border-radius:14px;padding:16px 18px;">'
        +'<div style="color:var(--muted);margin-bottom:10px;">'+ic('cart',16)+'</div>'
        +'<div style="font-size:24px;font-weight:800;color:var(--gold);line-height:1;letter-spacing:-.8px;font-variant-numeric:tabular-nums;">'+fPrice(hojeR)+'</div>'
        +'<div style="font-size:12px;color:var(--muted);margin-top:6px;font-weight:600;">Vendido hoje</div>'
        +'<div style="font-size:11px;color:var(--subtle);margin-top:3px;">'+hojeQ+' item'+(hojeQ===1?'':'s')+'</div>'
      +'</div>'
      +'<div style="background:var(--card);border:1.5px solid var(--line);border-radius:14px;padding:16px 18px;">'
        +'<div style="color:var(--muted);margin-bottom:10px;">'+ic('box',16)+'</div>'
        +'<div style="font-size:24px;font-weight:800;color:var(--text);line-height:1;letter-spacing:-.8px;font-variant-numeric:tabular-nums;">'+fPrice(mesR)+'</div>'
        +'<div style="font-size:12px;color:var(--muted);margin-top:6px;font-weight:600;">No mês</div>'
        +'<div style="font-size:11px;color:var(--subtle);margin-top:3px;">'+prods.filter(p=>p.active).length+' produto'+(prods.filter(p=>p.active).length===1?'':'s')+' ativo'+(prods.filter(p=>p.active).length===1?'':'s')+'</div>'
      +'</div>'
    +'</div>'
    +(S.opMode?'':'<button class="btn btn-p btn-block" style="margin-bottom:16px;" onclick="openVendaModal({})" type="button">'+ic('cart',16)+' Registrar venda de balcão</button>')
    +(alerta.length?'<div style="display:flex;align-items:flex-start;gap:10px;background:rgba(192,57,43,.08);border:1.5px solid rgba(192,57,43,.3);border-radius:12px;padding:12px 14px;margin-bottom:16px;font-size:13px;color:var(--text);">'
        +ic('alert',16)+'<span>Estoque baixo: <b>'+alerta.map(p=>sanitize(p.name)+' ('+p.stock+')').join(', ')+'</b></span></div>':'')
    +'<div class="dash-sec">Catálogo</div>'
    +list
    +(S.opMode?'':'<button class="btn btn-g btn-block" style="margin-top:10px;" onclick="openProdModal()" type="button">+ Adicionar produto</button>')
    +'<div class="dash-sec" style="margin-top:28px;">Últimas vendas</div>'
    +sales;
}

/* ── Cadastro do produto ── */
function openProdModal(id){
  if(opGuard()) return;
  const p=id?(S.prods||[]).find(x=>x.id===id):null;
  showModal('<h3>'+(p?'Editar produto':'Novo produto')+'</h3>'
    +'<div class="fld"><label>Nome *</label><input id="pd-n" type="text" value="'+sanitize(p?p.name:'')+'" placeholder="Ex: Pomada modeladora"></div>'
    +'<div class="two-col">'
      +'<div class="fld"><label>Preço de venda (R$)</label><input id="pd-p" type="number" min="0" step="0.50" value="'+(p?Number(p.price).toFixed(2):'30.00')+'"></div>'
      +'<div class="fld"><label>'+(p?'Estoque atual':'Estoque inicial')+'</label><input id="pd-s" type="number" min="0" step="1" value="'+(p?p.stock:0)+'"></div>'
    +'</div>'
    +'<div class="fld"><label>Avisar quando restar (un)</label><input id="pd-m" type="number" min="0" step="1" value="'+(p?(p.min_stock||0):2)+'">'
      +'<p class="fhint">O produto aparece como estoque baixo a partir dessa quantidade.</p></div>'
    +(p?'<label class="sched-toggle" style="margin-bottom:8px;"><input type="checkbox" id="pd-a" '+(p.active?'checked':'')+'><span>Produto ativo</span></label>':'')
    +'<p id="pd-err" class="ferr" style="min-height:18px;"></p>'
    +'<div class="modal-footer">'
      +(p?'<button class="btn btn-r" onclick="deleteProd(\''+p.id+'\')" type="button">Remover</button>'
         :'<button class="btn btn-g" onclick="closeModal()" type="button">Cancelar</button>')
      +'<button class="btn btn-p" id="pd-btn" onclick="saveProd('+(p?'\''+p.id+'\'':'null')+')" type="button">Salvar</button>'
    +'</div>');
}

async function saveProd(id){
  if(opGuard()) return;
  const err=$i('pd-err'), btn=$i('pd-btn');
  const name=($i('pd-n').value||'').trim();
  const price=parseFloat($i('pd-p').value)||0;
  const stock=parseInt($i('pd-s').value);
  const min=parseInt($i('pd-m').value)||0;
  const chk=$i('pd-a');
  err.textContent='';
  if(!name){ err.textContent='Digite o nome do produto.'; return; }
  if(price<0){ err.textContent='Preço inválido.'; return; }
  if(isNaN(stock)||stock<0){ err.textContent='Estoque inválido.'; return; }
  btn.disabled=true; btn.textContent='Salvando…';
  try{
    const body={name,price,stock,min_stock:min};
    if(id){
      if(chk) body.active=chk.checked;
      await dbPatch('products',{'id':'eq.'+id},body,tok());
    } else {
      body.shop_id=S.shop.id; body.active=true; body.sort_order=(S.prods||[]).length;
      await dbPost('products',body,tok());
    }
    closeModal(); await ensureProducts(true); renderProducts();
    toastOk(id?'Produto atualizado.':'Produto cadastrado!');
  }catch(e){
    btn.disabled=false; btn.textContent='Salvar';
    err.textContent='Erro: '+sanitize(e.message);
  }
}

function deleteProd(id){
  showModal('<h3>Remover produto?</h3><p class="modal-sub">As vendas já registradas continuam no histórico e no faturamento. Se você só quer parar de vendê-lo, prefira desmarcar "produto ativo".</p>'
    +'<div class="modal-footer"><button class="btn btn-g" onclick="openProdModal(\''+id+'\')" type="button">Voltar</button>'
    +'<button class="btn btn-r" onclick="confirmDelProd(\''+id+'\')" type="button">Remover</button></div>');
}
async function confirmDelProd(id){
  if(opGuard()) return;
  closeModal();
  try{
    await dbDel('products',{'id':'eq.'+id},tok());
    await ensureProducts(true); renderProducts(); toastOk('Produto removido.');
  }catch(e){ toastErr('Erro: '+e.message); }
}

/* ── Entrada de estoque ── */
function openEstoqueModal(id){
  if(opGuard()) return;
  const p=(S.prods||[]).find(x=>x.id===id); if(!p) return;
  showModal('<h3>Estoque &middot; '+sanitize(p.name)+'</h3>'
    +'<p class="modal-sub">Restam <b>'+p.stock+' un</b>. Use número negativo para dar baixa manual (perda, quebra).</p>'
    +'<div class="fld"><label>Quantidade a somar</label><input id="es-q" type="number" step="1" value="10"></div>'
    +'<p id="es-err" class="ferr" style="min-height:18px;"></p>'
    +'<div class="modal-footer"><button class="btn btn-g" onclick="closeModal()" type="button">Cancelar</button>'
    +'<button class="btn btn-p" id="es-btn" onclick="salvarEstoque(\''+id+'\')" type="button">Atualizar</button></div>');
}
async function salvarEstoque(id){
  if(opGuard()) return;
  const err=$i('es-err'), btn=$i('es-btn');
  const d=parseInt($i('es-q').value);
  err.textContent='';
  if(isNaN(d)||d===0){ err.textContent='Informe uma quantidade.'; return; }
  btn.disabled=true; btn.textContent='Salvando…';
  try{
    const r=await _db('POST','rpc/ajustar_estoque',{},{p_product_id:id,p_delta:d},tok());
    closeModal(); await ensureProducts(true); renderProducts();
    toastOk('Estoque atualizado: '+((r&&r.estoque)||0)+' un.');
  }catch(e){
    btn.disabled=false; btn.textContent='Atualizar';
    err.textContent='Erro: '+sanitize(e.message);
  }
}

/* ── Venda ──
   Serve para os dois casos: chamada sem apontamento e uma venda
   de balcao; chamada a partir da ficha do agendamento, ja vem com
   o cliente preenchido e a venda fica grudada naquele atendimento. */
async function openVendaModal(opt){
  if(opGuard()) return;
  opt=opt||{}; S.vendaOpt=opt;
  showModal('<h3>Registrar venda</h3><div class="mini-load"><div class="spinner"></div></div>');
  const todos=await ensureProducts();
  if(!$i('modal-ov')) return;
  if(S.prodsErr){
    showModal('<h3>Produtos indisponiveis</h3><p class="modal-sub">'+sanitize(S.prodsErr)+'</p>'
      +'<div class="modal-footer"><button class="btn btn-g" onclick="closeModal()" type="button">Fechar</button></div>');
    return;
  }
  const prods=todos.filter(p=>p.active);
  if(!prods.length){
    showModal('<h3>Nenhum produto</h3><p class="modal-sub">Cadastre um produto antes de lançar uma venda.</p>'
      +'<div class="modal-footer"><button class="btn btn-g" onclick="closeModal()" type="button">Fechar</button>'
      +'<button class="btn btn-p" onclick="closeModal();switchTab(\'products\');" type="button">Ir para Produtos</button></div>');
    return;
  }
  const disp=prods.filter(p=>p.stock>0);
  const pre=opt.prodId||((disp[0]||prods[0]).id);
  const opts=prods.map(p=>'<option value="'+p.id+'"'+(p.id===pre?' selected':'')+(p.stock<=0?' disabled':'')+'>'
    +sanitize(p.name)+' - '+fPrice(p.price)+(p.stock<=0?' (esgotado)':' ('+p.stock+' un)')+'</option>').join('');

  showModal('<h3>Registrar venda</h3>'
    +(opt.apptId
      ? '<p class="modal-sub">Vinculada ao agendamento de <b>'+sanitize(opt.name||'cliente')+'</b>.</p>'
      : '<p class="modal-sub">Venda de balcão, sem agendamento.</p>')
    +'<div class="fld"><label>Produto</label><select id="vd-prod" onchange="vendaCalc()">'+opts+'</select></div>'
    +'<div class="fld"><label>Quantidade</label><div class="qty-ctl">'
      +'<button type="button" onclick="vendaQty(-1)">&minus;</button>'
      +'<input id="vd-qty" type="number" min="1" step="1" value="1" oninput="vendaCalc()">'
      +'<button type="button" onclick="vendaQty(1)">+</button></div></div>'
    +(opt.apptId?'':'<div class="two-col">'
      +'<div class="fld"><label>Cliente (opcional)</label><input id="vd-nome" type="text" value="'+sanitize(opt.name||'')+'" placeholder="Nome"></div>'
      +'<div class="fld"><label>Telefone (opcional)</label><input id="vd-fone" type="tel" value="'+sanitize(opt.phone||'')+'" placeholder="(31) 90000-0000"></div></div>')
    +'<div class="vd-tot"><span style="font-size:12px;color:var(--muted);font-weight:600;letter-spacing:.4px;text-transform:uppercase;">Total</span><b id="vd-tot">&mdash;</b></div>'
    +'<p id="vd-err" class="ferr" style="min-height:18px;"></p>'
    +'<div class="modal-footer"><button class="btn btn-g" onclick="closeModal()" type="button">Cancelar</button>'
    +'<button class="btn btn-p" id="vd-btn" onclick="confirmarVenda()" type="button">Confirmar venda</button></div>');
  vendaCalc();
}

function vendaCalc(){
  const sel=$i('vd-prod'), qi=$i('vd-qty'); if(!sel||!qi) return;
  const p=(S.prods||[]).find(x=>x.id===sel.value);
  let q=parseInt(qi.value)||1;
  if(q<1) q=1;
  if(p&&p.stock>0&&q>p.stock) q=p.stock;
  qi.value=q;
  const t=$i('vd-tot'); if(t) t.innerHTML=p?fPrice(Number(p.price)*q):'&mdash;';
  const e=$i('vd-err'); if(e) e.textContent=(p&&p.stock<=0)?'Produto sem estoque.':'';
}
function vendaQty(d){
  const qi=$i('vd-qty'); if(!qi) return;
  qi.value=Math.max(1,(parseInt(qi.value)||1)+d);
  vendaCalc();
}

async function confirmarVenda(){
  if(opGuard()) return;
  const sel=$i('vd-prod'), err=$i('vd-err'), btn=$i('vd-btn');
  if(!sel||!err||!btn) return;
  const opt=S.vendaOpt||{};
  const qty=Math.max(1,parseInt($i('vd-qty').value)||1);
  const nome=opt.apptId?(opt.name||null):((($i('vd-nome')||{}).value||'').trim()||null);
  const fone=opt.apptId?(opt.phone||null):((($i('vd-fone')||{}).value||'').trim()||null);
  err.textContent=''; btn.disabled=true; btn.textContent='Salvando…';
  try{
    const r=await _db('POST','rpc/registrar_venda',{},{
      p_shop_id:S.shop.id,
      p_product_id:sel.value,
      p_qty:qty,
      p_appointment_id:opt.apptId||null,
      p_client_name:nome,
      p_client_phone:fone,
    },tok());
    closeModal();
    toastOk('Venda registrada · '+fPrice((r&&r.total)||0));
    await ensureProducts(true);
    if(opt.back){ openApptTicket(opt.back); return; }
    if(S.tab==='products') renderProducts();
    else if(S.tab==='dashboard') renderDashboard();
  }catch(e){
    btn.disabled=false; btn.textContent='Confirmar venda';
    err.textContent=sanitize(e.message);
  }
}

function cancelarVenda(id){
  if(opGuard()) return;
  const v=(S.vendas||[]).find(x=>x.id===id);
  showModal('<h3>Estornar venda?</h3><p class="modal-sub">'
    +(v?sanitize(v.product_name)+(v.qty>1?' &times;'+v.qty:'')+' &middot; '+fPrice(v.total)+'. ':'')
    +'A quantidade volta para o estoque e o valor sai do faturamento.</p>'
    +'<div class="modal-footer"><button class="btn btn-g" onclick="closeModal()" type="button">Voltar</button>'
    +'<button class="btn btn-r" onclick="confirmCancelVenda(\''+id+'\')" type="button">Estornar</button></div>');
}
async function confirmCancelVenda(id){
  if(opGuard()) return;
  closeModal();
  try{
    await _db('POST','rpc/cancelar_venda',{},{p_venda_id:id},tok());
    await ensureProducts(true); renderProducts(); toastOk('Venda estornada.');
  }catch(e){ toastErr('Erro: '+e.message); }
}

/* ── Ponte com a agenda ── */
function vendaDoAppt(id){
  const a=(S.agenda||[]).concat(S.gsCache||[]).find(x=>x.id===id);
  if(!a){ toastErr('Agendamento não encontrado.'); return; }
  openVendaModal({apptId:a.id,name:a.name,phone:a.phone,back:a.id});
}
async function loadApptProdutos(a){
  const el=$i('tk-prod'); if(!el) return;
  try{
    const rows=await dbGet('product_sales',{'appointment_id':'eq.'+a.id,'cancelled_at':'is.null','select':'product_name,qty,total'},tok());
    const el2=$i('tk-prod'); if(!el2) return;
    if(!rows||!rows.length){ el2.remove(); return; }
    const tot=rows.reduce((s,v)=>s+Number(v.total||0),0);
    el2.style.display='block';
    el2.style.color='var(--gold)';
    el2.innerHTML=ic('box',14)+' '+rows.map(v=>sanitize(v.product_name)+(v.qty>1?' &times;'+v.qty:'')).join(', ')+' &middot; <b>'+fPrice(tot)+'</b>';
  }catch(e){ const el2=$i('tk-prod'); if(el2) el2.remove(); }
}

