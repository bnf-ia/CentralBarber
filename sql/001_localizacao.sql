-- Central Barber · v6.0
-- Localização das barbearias para a busca "Barbearias perto de mim".
-- Rode uma vez no Supabase: SQL Editor > New query > colar > Run.
-- Pode rodar de novo sem problema (é idempotente).

alter table public.shops
  add column if not exists latitude  double precision,
  add column if not exists longitude double precision;

do $$
begin
  if not exists (select 1 from pg_constraint where conname = 'shops_latitude_valida') then
    alter table public.shops
      add constraint shops_latitude_valida  check (latitude  is null or latitude  between -90  and 90),
      add constraint shops_longitude_valida check (longitude is null or longitude between -180 and 180);
  end if;
end $$;

create index if not exists shops_localizacao_idx
  on public.shops (latitude, longitude)
  where latitude is not null and longitude is not null;

-- Não precisa de política nova: o app já lê shops sem login (busca pelo nome)
-- e o dono já atualiza a própria barbearia na tela de Configurações.
-- Confira em Authentication > Policies que a política de UPDATE de shops
-- só permite user_id = auth.uid().
