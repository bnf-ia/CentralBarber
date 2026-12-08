-- Central Barber · v6.0
-- Correções de segurança encontradas na revisão do banco (dez/2026).
-- Rode uma vez no Supabase: SQL Editor > New query > colar > Run.

-- 1. Busca e cancelamento pelo cliente exigem telefone com pelo menos 8 dígitos.
--    Antes, um telefone vazio virava o padrão '%' e casava com TODOS os
--    agendamentos: dava para listar os próximos horários de qualquer barbearia
--    (com o id de cada um) e cancelar todos sem login.
--    O app já exigia 8 dígitos na tela; agora o banco exige também.

create or replace function public.buscar_agendamentos(p_shop uuid, p_phone text)
returns table(id uuid, ticket_number text, service_name text, price numeric, date date, "time" text)
language sql
security definer
set search_path to 'public'
as $function$
  select a.id, a.ticket_number, a.service_name, a.price, a.date, a.time
  from appointments a
  where a.shop_id = p_shop
    and length(regexp_replace(coalesce(p_phone, ''), '\D', '', 'g')) >= 8
    and length(regexp_replace(coalesce(a.phone, ''), '\D', '', 'g')) >= 8
    and regexp_replace(a.phone, '\D', '', 'g')
        like '%' || right(regexp_replace(p_phone, '\D', '', 'g'), 8)
    and a.date >= current_date
    and (a.status <> 'cancelled' or a.status is null)
  order by a.date, a.time;
$function$;

create or replace function public.cancelar_agendamento(p_id uuid, p_phone text)
returns boolean
language plpgsql
security definer
set search_path to 'public'
as $function$
declare v_rows int;
begin
  if length(regexp_replace(coalesce(p_phone, ''), '\D', '', 'g')) < 8 then
    return false;
  end if;

  update appointments a
     set status = 'cancelled', cancelled_at = now()
   where a.id = p_id
     and (a.status <> 'cancelled' or a.status is null)
     and length(regexp_replace(coalesce(a.phone, ''), '\D', '', 'g')) >= 8
     and regexp_replace(a.phone, '\D', '', 'g')
         like '%' || right(regexp_replace(p_phone, '\D', '', 'g'), 8)
     and (a.date + a.time::time) > now()
         + ((select coalesce(s.cancel_hours, 2) from shops s where s.id = a.shop_id)
            || ' hours')::interval;
  get diagnostics v_rows = row_count;
  return v_rows > 0;
end;
$function$;

-- 2. Remove a inserção direta de agendamentos sem login.
--    O app agenda pela função criar_agendamento (que valida horário ocupado,
--    bloqueio e serviço). A política abaixo deixava qualquer um inserir direto
--    na tabela, pulando essas validações. O barbeiro continua criando
--    agendamentos pelo painel (política owner_manage_appointments).
drop policy if exists "anon pode agendar" on public.appointments;

-- 3. Fixa o search_path da função de gatilho (alerta do Supabase).
alter function public.preencher_dados_servico() set search_path = public;

-- Fica como está, de propósito:
-- - A view public_busy_slots (SECURITY DEFINER) mostra só barbearia, data,
--   hora e duração dos horários ocupados, sem nome nem telefone. É ela que
--   permite ao cliente ver horários livres sem acesso à tabela appointments.
