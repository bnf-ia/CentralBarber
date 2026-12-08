-- 006: assinaturas (SaaS). Teste grátis, pago até, cortesia, pausa de quem não paga.
-- Regras:
--   cortesia            -> grátis para sempre (ex.: Sr. Ávila)
--   pago_ate >= hoje    -> ativa
--   teste_ate >= hoje   -> teste
--   venceu há <= tolerância dias -> vencida (aviso, tudo funciona)
--   venceu há mais      -> pausada (cliente não agenda pelo link; o barbeiro segue usando o painel)
-- Pagamento é marcado pelo admin (link da InfinitePay por enquanto); depois entra webhook.

create table if not exists public.plataforma(
  id int primary key default 1 check (id = 1),
  preco_mensal numeric(10,2) not null default 39.90,
  dias_teste int not null default 14,
  dias_tolerancia int not null default 7,
  link_pagamento text,
  whatsapp_suporte text,
  atualizado_em timestamptz not null default now()
);
insert into public.plataforma(id) values (1) on conflict do nothing;
alter table public.plataforma enable row level security;
drop policy if exists plataforma_ler on public.plataforma;
create policy plataforma_ler on public.plataforma for select to authenticated using (true);

create table if not exists public.assinaturas(
  shop_id uuid primary key references public.shops(id) on delete cascade,
  plano text not null default 'essencial',
  cortesia boolean not null default false,
  teste_ate date,
  pago_ate date,
  valor numeric(10,2),            -- preço combinado; vazio = preço padrão da plataforma
  obs text,
  criado_em timestamptz not null default now(),
  atualizado_em timestamptz not null default now()
);
alter table public.assinaturas enable row level security;
drop policy if exists assinaturas_dono on public.assinaturas;
create policy assinaturas_dono on public.assinaturas for select to authenticated
  using (exists (select 1 from public.shops s where s.id = shop_id and s.user_id = (select auth.uid())));

create table if not exists public.pagamentos(
  id uuid primary key default gen_random_uuid(),
  shop_id uuid not null references public.shops(id) on delete cascade,
  valor numeric(10,2) not null,
  meses int not null default 1 check (meses between 1 and 24),
  forma text,
  obs text,
  pago_em date not null default current_date,
  criado_em timestamptz not null default now()
);
create index if not exists pagamentos_shop_idx on public.pagamentos(shop_id, pago_em desc);
alter table public.pagamentos enable row level security;
drop policy if exists pagamentos_dono on public.pagamentos;
create policy pagamentos_dono on public.pagamentos for select to authenticated
  using (exists (select 1 from public.shops s where s.id = shop_id and s.user_id = (select auth.uid())));

-- Situação de uma barbearia.
create or replace function public.situacao_assinatura(p_shop uuid)
returns text language plpgsql stable security definer set search_path = public as $$
declare a public.assinaturas; tol int; fim date;
begin
  select * into a from public.assinaturas where shop_id = p_shop;
  if not found then return 'teste'; end if;           -- sem registro: não bloqueia
  if a.cortesia then return 'cortesia'; end if;
  if a.pago_ate >= current_date then return 'ativa'; end if;
  if a.teste_ate >= current_date then return 'teste'; end if;
  fim := greatest(a.pago_ate, a.teste_ate);
  if fim is null then return 'teste'; end if;
  select dias_tolerancia into tol from public.plataforma where id = 1;
  if current_date - fim <= coalesce(tol, 7) then return 'vencida'; end if;
  return 'pausada';
end $$;

-- Página pública: pode agendar online?
create or replace function public.agendamento_online_ativo(p_shop uuid)
returns boolean language sql stable security definer set search_path = public as $$
  select public.situacao_assinatura(p_shop) <> 'pausada';
$$;

-- Barbeiro: a própria assinatura.
create or replace function public.minha_assinatura()
returns json language plpgsql stable security definer set search_path = public as $$
declare v_shop uuid; a public.assinaturas; p public.plataforma; sit text; fim date;
begin
  select id into v_shop from public.shops where user_id = auth.uid() order by created_at limit 1;
  if v_shop is null then return null; end if;
  select * into a from public.assinaturas where shop_id = v_shop;
  select * into p from public.plataforma where id = 1;
  sit := public.situacao_assinatura(v_shop);
  fim := case when sit = 'teste' then a.teste_ate else greatest(a.pago_ate, a.teste_ate) end;
  return json_build_object(
    'situacao', sit, 'plano', coalesce(a.plano, 'essencial'), 'cortesia', coalesce(a.cortesia, false),
    'teste_ate', a.teste_ate, 'pago_ate', a.pago_ate, 'vence_em', fim,
    'dias', case when fim is null then null else fim - current_date end,
    'pausa_em', case when fim is null then null else fim + p.dias_tolerancia end,
    'valor', coalesce(a.valor, p.preco_mensal),
    'link_pagamento', p.link_pagamento, 'whatsapp_suporte', p.whatsapp_suporte,
    'pagamentos', coalesce((select json_agg(json_build_object('valor', g.valor, 'meses', g.meses, 'pago_em', g.pago_em, 'forma', g.forma) order by g.pago_em desc)
                              from (select * from public.pagamentos where shop_id = v_shop order by pago_em desc limit 12) g), '[]'::json)
  );
end $$;

-- Toda barbearia nova começa em teste grátis.
create or replace function public.criar_assinatura_teste()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.assinaturas(shop_id, teste_ate)
  values (new.id, current_date + (select dias_teste from public.plataforma where id = 1))
  on conflict (shop_id) do nothing;
  return new;
end $$;
drop trigger if exists trg_assinatura_teste on public.shops;
create trigger trg_assinatura_teste after insert on public.shops
  for each row execute function public.criar_assinatura_teste();

-- Barbearia pausada não recebe agendamento de cliente (o dono continua lançando no painel).
create or replace function public.bloquear_agendamento_pausado()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  if public.situacao_assinatura(new.shop_id) = 'pausada'
     and not exists (select 1 from public.shops s where s.id = new.shop_id and s.user_id = auth.uid()) then
    raise exception 'Agendamento online pausado';
  end if;
  return new;
end $$;
drop trigger if exists trg_bloquear_pausado on public.appointments;
create trigger trg_bloquear_pausado before insert on public.appointments
  for each row execute function public.bloquear_agendamento_pausado();

-- ── Admin ──
create or replace function public.admin_assinaturas()
returns json language plpgsql stable security definer set search_path = public as $$
declare p public.plataforma;
begin
  if not public.is_admin() then raise exception 'Sem permissão'; end if;
  select * into p from public.plataforma where id = 1;
  return json_build_object(
    'plataforma', row_to_json(p),
    'barbearias', coalesce((select json_agg(x order by x.situacao_ordem, x.nome) from (
      select s.id, s.name as nome, s.slug, s.teste, s.created_at as criada_em,
             public.situacao_assinatura(s.id) as situacao,
             case public.situacao_assinatura(s.id) when 'pausada' then 1 when 'vencida' then 2 when 'teste' then 3 when 'ativa' then 4 else 5 end as situacao_ordem,
             a.cortesia, a.teste_ate, a.pago_ate, a.valor, a.obs, a.plano,
             coalesce(a.valor, p.preco_mensal) as valor_efetivo,
             (select max(g.pago_em) from public.pagamentos g where g.shop_id = s.id) as ultimo_pagamento,
             (select coalesce(sum(g.valor), 0) from public.pagamentos g where g.shop_id = s.id) as total_pago
        from public.shops s left join public.assinaturas a on a.shop_id = s.id) x), '[]'::json)
  );
end $$;

create or replace function public.admin_assinatura_salvar(
  p_shop uuid, p_cortesia boolean, p_teste_ate date, p_pago_ate date, p_valor numeric, p_obs text)
returns void language plpgsql security definer set search_path = public as $$
begin
  if not public.is_admin() then raise exception 'Sem permissão'; end if;
  insert into public.assinaturas(shop_id, cortesia, teste_ate, pago_ate, valor, obs, atualizado_em)
  values (p_shop, coalesce(p_cortesia, false), p_teste_ate, p_pago_ate, p_valor, nullif(trim(p_obs), ''), now())
  on conflict (shop_id) do update set cortesia = excluded.cortesia, teste_ate = excluded.teste_ate,
    pago_ate = excluded.pago_ate, valor = excluded.valor, obs = excluded.obs, atualizado_em = now();
end $$;

-- Registra um pagamento e empurra o "pago até" (a partir do que for mais tarde: hoje, fim do teste ou pago até).
create or replace function public.admin_registrar_pagamento(
  p_shop uuid, p_valor numeric, p_meses int, p_forma text, p_obs text)
returns date language plpgsql security definer set search_path = public as $$
declare base date; novo date;
begin
  if not public.is_admin() then raise exception 'Sem permissão'; end if;
  if p_valor is null or p_valor < 0 then raise exception 'Valor inválido'; end if;
  insert into public.assinaturas(shop_id) values (p_shop) on conflict do nothing;
  select greatest(current_date - 1, coalesce(pago_ate, current_date - 1), coalesce(teste_ate, current_date - 1))
    into base from public.assinaturas where shop_id = p_shop;
  novo := (base + make_interval(months => greatest(coalesce(p_meses, 1), 1)))::date;
  insert into public.pagamentos(shop_id, valor, meses, forma, obs)
  values (p_shop, p_valor, greatest(coalesce(p_meses, 1), 1), nullif(trim(p_forma), ''), nullif(trim(p_obs), ''));
  update public.assinaturas set pago_ate = novo, atualizado_em = now() where shop_id = p_shop;
  return novo;
end $$;

create or replace function public.admin_plataforma_salvar(
  p_preco numeric, p_dias_teste int, p_tolerancia int, p_link text, p_whatsapp text)
returns void language plpgsql security definer set search_path = public as $$
begin
  if not public.is_admin() then raise exception 'Sem permissão'; end if;
  update public.plataforma set preco_mensal = p_preco, dias_teste = p_dias_teste, dias_tolerancia = p_tolerancia,
    link_pagamento = nullif(trim(p_link), ''), whatsapp_suporte = nullif(trim(p_whatsapp), ''), atualizado_em = now()
   where id = 1;
end $$;

-- Permissões: nada para o público, exceto saber se a agenda online está ativa.
revoke all on function public.situacao_assinatura(uuid) from public, anon, authenticated;
revoke all on function public.agendamento_online_ativo(uuid) from public;
grant execute on function public.agendamento_online_ativo(uuid) to anon, authenticated;
revoke all on function public.minha_assinatura() from public, anon;
grant execute on function public.minha_assinatura() to authenticated;
revoke all on function public.criar_assinatura_teste() from public, anon, authenticated;
revoke all on function public.bloquear_agendamento_pausado() from public, anon, authenticated;
revoke all on function public.admin_assinaturas() from public, anon;
revoke all on function public.admin_assinatura_salvar(uuid, boolean, date, date, numeric, text) from public, anon;
revoke all on function public.admin_registrar_pagamento(uuid, numeric, int, text, text) from public, anon;
revoke all on function public.admin_plataforma_salvar(numeric, int, int, text, text) from public, anon;
grant execute on function public.admin_assinaturas() to authenticated;
grant execute on function public.admin_assinatura_salvar(uuid, boolean, date, date, numeric, text) to authenticated;
grant execute on function public.admin_registrar_pagamento(uuid, numeric, int, text, text) to authenticated;
grant execute on function public.admin_plataforma_salvar(numeric, int, int, text, text) to authenticated;

-- Barbearias que já existem: Sr. Ávila cortesia (única grátis); as de teste também, para não pausarem.
insert into public.assinaturas(shop_id, cortesia, obs)
select s.id, true, case when s.teste then 'Barbearia de teste' else 'Cortesia: primeira barbearia parceira' end
  from public.shops s
 where s.slug = 'sr-avila' or s.teste
on conflict (shop_id) do update set cortesia = true, obs = excluded.obs;
-- Outras que existirem: teste grátis a partir de hoje.
insert into public.assinaturas(shop_id, teste_ate)
select s.id, current_date + 14 from public.shops s
on conflict (shop_id) do nothing;
