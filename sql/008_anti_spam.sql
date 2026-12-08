-- 008: proteção contra agendamentos falsos em massa.
-- Vale só para quem NÃO é o dono da barbearia (cliente pelo link). O barbeiro no painel não tem limite.
--  * telefone com 10 a 13 dígitos e nome com 2 a 60 letras;
--  * no máximo 3 horários futuros por telefone em cada barbearia;
--  * no máximo 12 agendamentos pelo link por barbearia a cada 10 minutos;
--  * lista de espera: 1 por telefone por dia e no máximo 15 entradas por barbearia a cada 10 minutos.

create or replace function public.limitar_agendamento_cliente()
returns trigger language plpgsql security definer set search_path = public as $$
declare v_dig text;
begin
  if exists (select 1 from public.shops s where s.id = new.shop_id and s.user_id = auth.uid())
     or coalesce(public.is_admin(), false) then
    return new;
  end if;
  v_dig := public.tel_digitos(new.phone);
  if length(v_dig) < 10 or length(v_dig) > 13 then
    raise exception 'Telefone invalido: informe DDD e numero';
  end if;
  if length(trim(coalesce(new.name, ''))) < 2 or length(trim(new.name)) > 60 then
    raise exception 'Nome invalido';
  end if;
  if (select count(*) from public.appointments a
       where a.shop_id = new.shop_id and a.date >= current_date
         and (a.status <> 'cancelled' or a.status is null)
         and public.tel_confere(a.phone, new.phone)) >= 3 then
    raise exception 'Limite de agendamentos: este telefone ja tem 3 horarios marcados';
  end if;
  if (select count(*) from public.appointments a
       where a.shop_id = new.shop_id and a.origem = 'app'
         and a.created_at > now() - interval '10 minutes') >= 12 then
    raise exception 'Muitos agendamentos em pouco tempo. Tente de novo em alguns minutos';
  end if;
  return new;
end $$;

drop trigger if exists trg_x_limite_cliente on public.appointments;
create trigger trg_x_limite_cliente before insert on public.appointments
  for each row execute function public.limitar_agendamento_cliente();

create or replace function public.limitar_lista_espera()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  if exists (select 1 from public.shops s where s.id = new.shop_id and s.user_id = auth.uid()) then
    return new;
  end if;
  if length(public.tel_digitos(new.phone)) < 10 or length(public.tel_digitos(new.phone)) > 13 then
    raise exception 'Telefone invalido: informe DDD e numero';
  end if;
  if length(trim(coalesce(new.nome, ''))) < 2 or length(trim(new.nome)) > 60 then
    raise exception 'Nome invalido';
  end if;
  if exists (select 1 from public.lista_espera e
              where e.shop_id = new.shop_id and e.date = new.date and public.tel_confere(e.phone, new.phone)) then
    raise exception 'Voce ja esta na lista de espera deste dia';
  end if;
  if (select count(*) from public.lista_espera e
       where e.shop_id = new.shop_id and e.criado_em > now() - interval '10 minutes') >= 15 then
    raise exception 'Muitos pedidos em pouco tempo. Tente de novo em alguns minutos';
  end if;
  return new;
end $$;

drop trigger if exists trg_x_limite_espera on public.lista_espera;
create trigger trg_x_limite_espera before insert on public.lista_espera
  for each row execute function public.limitar_lista_espera();

revoke all on function public.limitar_agendamento_cliente() from public, anon, authenticated;
revoke all on function public.limitar_lista_espera() from public, anon, authenticated;
