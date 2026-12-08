-- 007: dados públicos da plataforma para a página de vendas (barbeiro.html).
-- Só preço, dias de teste e WhatsApp do suporte. Nada de link de pagamento ou dados de barbearias.
create or replace function public.plataforma_publica()
returns json language sql stable security definer set search_path = public as $$
  select json_build_object('preco_mensal', p.preco_mensal, 'dias_teste', p.dias_teste,
                           'whatsapp_suporte', p.whatsapp_suporte)
    from public.plataforma p where p.id = 1;
$$;
revoke all on function public.plataforma_publica() from public;
grant execute on function public.plataforma_publica() to anon, authenticated;
