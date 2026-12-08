-- Central Barber · v7.0 · Fase 1
-- Métricas de uso para o administrador do sistema:
--   - origem de cada agendamento (cliente pelo app × barbeiro pelo painel)
--   - acessos do barbeiro ao painel e visitas à página da barbearia (por dia)
--   - relatório admin_uso() só para quem está na tabela admins
-- Nenhum dado pessoal novo é guardado: só contagens por barbearia e dia.

-- 1. Origem do agendamento ------------------------------------------------
alter table public.appointments
  add column if not exists origem text;

do $$
begin
  if not exists (select 1 from pg_constraint where conname = 'appointments_origem_valida') then
    alter table public.appointments
      add constraint appointments_origem_valida check (origem is null or origem in ('app','painel'));
  end if;
end $$;

-- Decidido pelo banco no momento da gravação:
-- quem está logado como dono da barbearia => 'painel'; qualquer outro => 'app'.
-- Agendamentos antigos ficam com origem nula ("desconhecida").
create or replace function public.definir_origem_agendamento()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if new.origem is null then
    if auth.uid() is not null and exists (
         select 1 from shops s where s.id = new.shop_id and s.user_id = auth.uid()) then
      new.origem := 'painel';
    else
      new.origem := 'app';
    end if;
  end if;
  return new;
end $$;

drop trigger if exists trg_origem_agendamento on public.appointments;
create trigger trg_origem_agendamento
  before insert on public.appointments
  for each row execute function public.definir_origem_agendamento();

-- 2. Uso diário por barbearia ---------------------------------------------
create table if not exists public.uso_diario (
  shop_id               uuid not null references public.shops(id) on delete cascade,
  dia                   date not null default current_date,
  visitas               integer not null default 0,
  acessos_painel        integer not null default 0,
  ultimo_acesso_painel  timestamptz,
  primary key (shop_id, dia)
);
alter table public.uso_diario enable row level security;
-- Sem políticas: só as funções abaixo leem e escrevem.

-- Visita à página pública da barbearia (o app manda uma vez por sessão).
create or replace function public.registrar_visita(p_shop uuid)
returns void
language sql
security definer
set search_path = public
as $$
  insert into uso_diario (shop_id, dia, visitas)
  select p_shop, current_date, 1
  where exists (select 1 from shops where id = p_shop)
  on conflict (shop_id, dia) do update set visitas = uso_diario.visitas + 1;
$$;

-- Acesso do barbeiro ao próprio painel.
create or replace function public.registrar_acesso_painel()
returns void
language sql
security definer
set search_path = public
as $$
  insert into uso_diario (shop_id, dia, acessos_painel, ultimo_acesso_painel)
  select s.id, current_date, 1, now() from shops s where s.user_id = auth.uid()
  on conflict (shop_id, dia) do update
    set acessos_painel = uso_diario.acessos_painel + 1,
        ultimo_acesso_painel = now();
$$;

revoke execute on function public.registrar_acesso_painel() from public, anon;
grant  execute on function public.registrar_acesso_painel() to authenticated;

-- 3. Barbearias de teste (não entram nas métricas) -------------------------
alter table public.shops
  add column if not exists teste boolean not null default false;

update public.shops set teste = true where name ilike 'teste%' and teste = false;

create or replace function public.admin_marcar_teste(p_shop uuid, p_teste boolean)
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  if not coalesce(is_admin(), false) then raise exception 'Sem permissao.'; end if;
  update shops set teste = p_teste where id = p_shop;
end $$;

-- 4. Relatório para o administrador ---------------------------------------
create or replace function public.admin_uso(p_dias integer default 30)
returns json
language plpgsql
stable
security definer
set search_path = public
as $$
declare
  v_ini date := current_date - greatest(1, least(coalesce(p_dias, 30), 365)) + 1;
  v_out json;
begin
  if not coalesce(is_admin(), false) then raise exception 'Sem permissao.'; end if;

  select json_build_object(
    'periodo_dias', current_date - v_ini + 1,
    'barbearias', coalesce((
      select json_agg(x order by x.teste, x.agend_periodo desc, x.nome)
      from (
        select
          s.id, s.name as nome, s.slug, s.teste, s.created_at::date as criada_em,
          (s.latitude is not null) as tem_localizacao,
          (select count(*) from appointments a where a.shop_id = s.id and a.created_at::date >= v_ini) as agend_periodo,
          (select count(*) from appointments a where a.shop_id = s.id and a.created_at::date >= v_ini and a.origem = 'app') as app,
          (select count(*) from appointments a where a.shop_id = s.id and a.created_at::date >= v_ini and a.origem = 'painel') as painel,
          (select count(*) from appointments a where a.shop_id = s.id and a.created_at::date >= v_ini and a.origem is null) as desconhecida,
          (select count(*) from appointments a where a.shop_id = s.id and a.created_at::date >= v_ini and a.status = 'cancelled') as cancelados,
          (select count(*) from appointments a where a.shop_id = s.id) as agend_total,
          (select max(a.created_at) from appointments a where a.shop_id = s.id) as ultimo_agendamento,
          (select max(a.created_at) from appointments a where a.shop_id = s.id and a.origem = 'app') as ultimo_agend_app,
          (select coalesce(sum(u.visitas), 0) from uso_diario u where u.shop_id = s.id and u.dia >= v_ini) as visitas,
          (select count(*) from uso_diario u where u.shop_id = s.id and u.dia >= v_ini and u.acessos_painel > 0) as dias_painel,
          (select max(u.ultimo_acesso_painel) from uso_diario u where u.shop_id = s.id) as ultimo_acesso_painel
        from shops s
      ) x
    ), '[]'::json),
    'semanas', coalesce((
      select json_agg(w order by w.semana)
      from (
        select date_trunc('week', a.created_at)::date as semana,
               count(*) filter (where a.origem = 'app')    as app,
               count(*) filter (where a.origem = 'painel') as painel,
               count(*) filter (where a.origem is null)    as desconhecida
        from appointments a
        join shops s on s.id = a.shop_id and not s.teste
        where a.created_at >= date_trunc('week', current_date) - interval '11 weeks'
        group by 1
      ) w
    ), '[]'::json)
  ) into v_out;

  return v_out;
end $$;

revoke execute on function public.admin_uso(integer) from public, anon;
revoke execute on function public.admin_marcar_teste(uuid, boolean) from public, anon;
revoke execute on function public.definir_origem_agendamento() from public, anon, authenticated;
grant  execute on function public.admin_uso(integer) to authenticated;
grant  execute on function public.admin_marcar_teste(uuid, boolean) to authenticated;
