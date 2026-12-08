-- Central Barber · v7.0
-- "Meus agendamentos" passa a devolver serviço e duração (necessários para remarcar).
-- Mantém as regras da 002: telefone com 8+ dígitos, comparado pelos 8 últimos.

drop function if exists public.buscar_agendamentos(uuid, text);
create function public.buscar_agendamentos(p_shop uuid, p_phone text)
returns table(id uuid, ticket_number text, service_id uuid, service_name text, duration integer,
              price numeric, date date, "time" text, remarcado_em timestamptz)
language sql
stable
security definer
set search_path = public
as $$
  select a.id, a.ticket_number, a.service_id, a.service_name, a.duration,
         a.price, a.date, a.time, a.remarcado_em
  from appointments a
  where a.shop_id = p_shop
    and tel_confere(a.phone, p_phone)
    and a.date >= current_date
    and (a.status <> 'cancelled' or a.status is null)
  order by a.date, a.time;
$$;
