-- Central Barber · v7.0 · Fases 2 e 3
-- Vitrine (capa e galeria), remarcar, cartão fidelidade, avaliações,
-- lista de espera e aviso ao vivo de novo agendamento.
-- Regra usada em tudo que o cliente faz sem login: o telefone precisa ter
-- pelo menos 8 dígitos e é comparado pelos 8 últimos (igual ao cancelamento).

-- Telefone só com dígitos, para comparar.
create or replace function public.tel_digitos(p text)
returns text language sql immutable set search_path = public
as $$ select regexp_replace(coalesce(p, ''), '\D', '', 'g') $$;

create or replace function public.tel_confere(p_salvo text, p_digitado text)
returns boolean language sql immutable set search_path = public
as $$
  select length(tel_digitos(p_digitado)) >= 8
     and length(tel_digitos(p_salvo)) >= 8
     and right(tel_digitos(p_salvo), 8) = right(tel_digitos(p_digitado), 8)
$$;

-- 1. VITRINE ---------------------------------------------------------------
alter table public.shops
  add column if not exists capa_url text,
  add column if not exists galeria  jsonb not null default '[]'::jsonb,
  add column if not exists sobre    text;

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('barbearias', 'barbearias', true, 3145728, array['image/jpeg','image/png','image/webp'])
on conflict (id) do nothing;

-- Cada barbeiro só mexe na pasta da própria barbearia: barbearias/<shop_id>/...
drop policy if exists "barbearias: dono envia" on storage.objects;
create policy "barbearias: dono envia" on storage.objects for insert to authenticated
  with check (bucket_id = 'barbearias'
    and (storage.foldername(name))[1] in (select id::text from public.shops where user_id = auth.uid()));
drop policy if exists "barbearias: dono altera" on storage.objects;
create policy "barbearias: dono altera" on storage.objects for update to authenticated
  using (bucket_id = 'barbearias'
    and (storage.foldername(name))[1] in (select id::text from public.shops where user_id = auth.uid()));
drop policy if exists "barbearias: dono apaga" on storage.objects;
create policy "barbearias: dono apaga" on storage.objects for delete to authenticated
  using (bucket_id = 'barbearias'
    and (storage.foldername(name))[1] in (select id::text from public.shops where user_id = auth.uid()));

-- 2. REMARCAR --------------------------------------------------------------
alter table public.appointments add column if not exists remarcado_em timestamptz;

create or replace function public.remarcar_agendamento(p_id uuid, p_phone text, p_date date, p_time text)
returns json
language plpgsql
security definer
set search_path = public
as $$
declare
  a      appointments%rowtype;
  v_horas int;
  v_n    int;
  v_ticket text;
begin
  select * into a from appointments where id = p_id for update;
  if not found or not tel_confere(a.phone, p_phone) then raise exception 'Agendamento nao encontrado'; end if;
  if a.status = 'cancelled' then raise exception 'Agendamento cancelado'; end if;

  v_horas := coalesce((select cancel_hours from shops where id = a.shop_id), 2);
  if (a.date + a.time::time) <= now() + (v_horas || ' hours')::interval then
    raise exception 'Fora do prazo para remarcar';
  end if;
  if p_date < current_date or p_date > current_date + 90 then
    raise exception 'Data fora do periodo permitido';
  end if;
  if (p_date + p_time::time) <= now() then raise exception 'Horario ja passou'; end if;

  if exists (select 1 from blocked_slots b where b.shop_id = a.shop_id and b.date = p_date
               and (b.time is null or b.time::time = p_time::time)) then
    raise exception 'Horario bloqueado';
  end if;
  if exists (select 1 from appointments o where o.shop_id = a.shop_id and o.date = p_date and o.id <> a.id
               and (o.status <> 'cancelled' or o.status is null)
               and (p_time::time, p_time::time + (a.duration || ' min')::interval)
                   overlaps (o.time::time, o.time::time + (o.duration || ' min')::interval)) then
    raise exception 'Horario ja ocupado';
  end if;

  if p_date <> a.date then
    v_n := (select count(*) + 1 from appointments o where o.shop_id = a.shop_id and o.date = p_date);
    v_ticket := split_part(a.ticket_number, '-', 1) || '-' || to_char(p_date, 'DDMM') || '-' || lpad(v_n::text, 2, '0');
  else
    v_ticket := a.ticket_number;
  end if;

  update appointments
     set date = p_date, time = p_time, ticket_number = v_ticket, remarcado_em = now()
   where id = a.id;

  return json_build_object('id', a.id, 'ticket_number', v_ticket, 'date', p_date, 'time', p_time);
end $$;

-- 3. CARTÃO FIDELIDADE -----------------------------------------------------
alter table public.shops
  add column if not exists fidelidade_meta   integer check (fidelidade_meta is null or fidelidade_meta between 2 and 50),
  add column if not exists fidelidade_premio text;

create table if not exists public.fidelidade_resgates (
  id        uuid primary key default gen_random_uuid(),
  shop_id   uuid not null references public.shops(id) on delete cascade,
  telefone  text not null,               -- só dígitos
  criado_em timestamptz not null default now()
);
create index if not exists fidelidade_resgates_shop_tel on public.fidelidade_resgates (shop_id, right(telefone, 8));
alter table public.fidelidade_resgates enable row level security;
drop policy if exists "fidelidade: dono le" on public.fidelidade_resgates;
create policy "fidelidade: dono le" on public.fidelidade_resgates for select to authenticated
  using (exists (select 1 from shops s where s.id = shop_id and s.user_id = auth.uid()));

-- Visitas válidas = atendimentos que já passaram, não cancelados e sem falta.
create or replace function public.fidelidade_cliente(p_shop uuid, p_phone text)
returns json
language plpgsql
stable
security definer
set search_path = public
as $$
declare
  v_meta int; v_premio text; v_visitas int; v_resg int;
begin
  select fidelidade_meta, fidelidade_premio into v_meta, v_premio from shops where id = p_shop;
  if v_meta is null or length(tel_digitos(p_phone)) < 8 then
    return json_build_object('ativo', false);
  end if;
  v_visitas := (select count(*) from appointments a
                 where a.shop_id = p_shop and tel_confere(a.phone, p_phone)
                   and a.status <> 'cancelled' and coalesce(a.attendance, 'pending') <> 'no_show'
                   and (a.date + a.time::time) < now());
  v_resg := (select count(*) from fidelidade_resgates r
              where r.shop_id = p_shop and right(r.telefone, 8) = right(tel_digitos(p_phone), 8));
  return json_build_object(
    'ativo', true, 'meta', v_meta, 'premio', v_premio,
    'visitas', v_visitas, 'resgates', v_resg,
    'saldo', greatest(0, v_visitas - v_resg * v_meta));
end $$;

create or replace function public.fidelidade_resgatar(p_shop uuid, p_phone text)
returns json
language plpgsql
security definer
set search_path = public
as $$
declare v json;
begin
  if not exists (select 1 from shops where id = p_shop and user_id = auth.uid()) then
    raise exception 'Sem permissao';
  end if;
  v := fidelidade_cliente(p_shop, p_phone);
  if not coalesce((v->>'ativo')::boolean, false) then raise exception 'Cartao fidelidade desligado'; end if;
  if (v->>'saldo')::int < (v->>'meta')::int then raise exception 'Cliente ainda nao completou o cartao'; end if;
  insert into fidelidade_resgates (shop_id, telefone) values (p_shop, tel_digitos(p_phone));
  return fidelidade_cliente(p_shop, p_phone);
end $$;
revoke execute on function public.fidelidade_resgatar(uuid, text) from public, anon;
grant  execute on function public.fidelidade_resgatar(uuid, text) to authenticated;

-- 4. AVALIAÇÕES ------------------------------------------------------------
create table if not exists public.avaliacoes (
  id             uuid primary key default gen_random_uuid(),
  shop_id        uuid not null references public.shops(id) on delete cascade,
  appointment_id uuid not null unique references public.appointments(id) on delete cascade,
  nota           smallint not null check (nota between 1 and 5),
  comentario     text check (comentario is null or length(comentario) <= 500),
  nome           text,                  -- só o primeiro nome do cliente
  oculta         boolean not null default false,
  criado_em      timestamptz not null default now()
);
create index if not exists avaliacoes_shop on public.avaliacoes (shop_id, criado_em desc);
alter table public.avaliacoes enable row level security;
drop policy if exists "avaliacoes: todos leem as visiveis" on public.avaliacoes;
create policy "avaliacoes: todos leem as visiveis" on public.avaliacoes for select
  using (not oculta or exists (select 1 from shops s where s.id = shop_id and s.user_id = auth.uid()));
drop policy if exists "avaliacoes: dono oculta" on public.avaliacoes;
create policy "avaliacoes: dono oculta" on public.avaliacoes for update to authenticated
  using (exists (select 1 from shops s where s.id = shop_id and s.user_id = auth.uid()))
  with check (exists (select 1 from shops s where s.id = shop_id and s.user_id = auth.uid()));

-- O id do agendamento funciona como chave: só quem recebeu o link (ou achou
-- pelo próprio telefone em "Meus agendamentos") consegue avaliar.
create or replace function public.avaliar(p_appointment uuid, p_nota integer, p_comentario text)
returns boolean
language plpgsql
security definer
set search_path = public
as $$
declare a appointments%rowtype;
begin
  select * into a from appointments where id = p_appointment;
  if not found then raise exception 'Agendamento nao encontrado'; end if;
  if a.status = 'cancelled' or coalesce(a.attendance, 'pending') = 'no_show' then raise exception 'Agendamento nao pode ser avaliado'; end if;
  if (a.date + a.time::time) > now() then raise exception 'Avalie depois do atendimento'; end if;
  if a.date < current_date - 60 then raise exception 'Prazo para avaliar encerrado'; end if;
  if p_nota is null or p_nota not between 1 and 5 then raise exception 'Nota invalida'; end if;
  insert into avaliacoes (shop_id, appointment_id, nota, comentario, nome)
  values (a.shop_id, a.id, p_nota,
          nullif(left(btrim(coalesce(p_comentario, '')), 500), ''),
          nullif(split_part(btrim(coalesce(a.name, '')), ' ', 1), ''))
  on conflict (appointment_id) do nothing;
  return found;
end $$;

-- Dados mínimos para a tela de avaliação aberta pelo link.
create or replace function public.agendamento_para_avaliar(p_appointment uuid)
returns json
language sql
stable
security definer
set search_path = public
as $$
  select json_build_object('id', a.id, 'service_name', a.service_name, 'date', a.date, 'time', a.time,
                           'ja_avaliado', exists (select 1 from avaliacoes v where v.appointment_id = a.id),
                           'pode', a.status <> 'cancelled' and (a.date + a.time::time) < now() and a.date >= current_date - 60)
  from appointments a where a.id = p_appointment
$$;

-- Atendimentos recentes do cliente que ainda não foram avaliados.
create or replace function public.buscar_para_avaliar(p_shop uuid, p_phone text)
returns table(id uuid, service_name text, date date, "time" text)
language sql
stable
security definer
set search_path = public
as $$
  select a.id, a.service_name, a.date, a.time from appointments a
   where a.shop_id = p_shop and tel_confere(a.phone, p_phone)
     and a.status <> 'cancelled' and coalesce(a.attendance, 'pending') <> 'no_show'
     and (a.date + a.time::time) < now() and a.date >= current_date - 30
     and not exists (select 1 from avaliacoes v where v.appointment_id = a.id)
   order by a.date desc, a.time desc limit 5
$$;

-- 5. LISTA DE ESPERA -------------------------------------------------------
create table if not exists public.lista_espera (
  id         uuid primary key default gen_random_uuid(),
  shop_id    uuid not null references public.shops(id) on delete cascade,
  date       date not null,
  service_id uuid references public.services(id) on delete set null,
  nome       text not null,
  phone      text not null,
  avisado_em timestamptz,
  criado_em  timestamptz not null default now()
);
create index if not exists lista_espera_dia on public.lista_espera (shop_id, date);
alter table public.lista_espera enable row level security;
drop policy if exists "espera: dono gerencia" on public.lista_espera;
create policy "espera: dono gerencia" on public.lista_espera for all to authenticated
  using (exists (select 1 from shops s where s.id = shop_id and s.user_id = auth.uid()))
  with check (exists (select 1 from shops s where s.id = shop_id and s.user_id = auth.uid()));

create or replace function public.entrar_lista_espera(p_shop uuid, p_date date, p_service uuid, p_nome text, p_phone text)
returns boolean
language plpgsql
security definer
set search_path = public
as $$
begin
  if length(tel_digitos(p_phone)) < 10 then raise exception 'Telefone invalido'; end if;
  if length(btrim(coalesce(p_nome, ''))) < 2 then raise exception 'Nome invalido'; end if;
  if p_date < current_date or p_date > current_date + 90 then raise exception 'Data fora do periodo permitido'; end if;
  if not exists (select 1 from shops where id = p_shop) then raise exception 'Barbearia nao encontrada'; end if;
  if exists (select 1 from lista_espera e where e.shop_id = p_shop and e.date = p_date
               and right(tel_digitos(e.phone), 8) = right(tel_digitos(p_phone), 8)) then
    return true;  -- já está na lista
  end if;
  if (select count(*) from lista_espera e where e.shop_id = p_shop and e.date = p_date) >= 30 then
    raise exception 'Lista de espera cheia';
  end if;
  insert into lista_espera (shop_id, date, service_id, nome, phone)
  values (p_shop, p_date, p_service, left(btrim(p_nome), 80), left(btrim(p_phone), 30));
  return true;
end $$;

-- 6. AVISO AO VIVO DE NOVO AGENDAMENTO --------------------------------------
-- O painel do barbeiro escuta inserções em appointments (Realtime respeita o RLS:
-- cada barbeiro só recebe as da própria barbearia).
do $$
begin
  if not exists (select 1 from pg_publication_tables
                  where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = 'appointments') then
    alter publication supabase_realtime add table public.appointments;
  end if;
end $$;
