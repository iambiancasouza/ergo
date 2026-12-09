-- =============================================================================
-- Ergo · função delete_own_account
--
-- Exclui a conta de quem chama. Apagar a linha de auth.users apaga em cascata
-- o perfil, as sessões, as tentativas, a revisão e as dicas salvas (todas as
-- tabelas têm "references auth.users on delete cascade"). A foto do Storage é
-- apagada antes, pela Server Action, porque o Storage não aceita exclusão por
-- SQL.
-- =============================================================================

create function public.delete_own_account()
returns void
language plpgsql
-- security definer: o papel authenticated não pode apagar de auth.users. A
-- função não recebe id: só apaga quem está chamando (auth.uid()).
security definer
set search_path = ''
as $$
begin
  if auth.uid() is null then
    raise exception 'Sem usuário logado.';
  end if;

  delete from auth.users where id = auth.uid();
end;
$$;

comment on function public.delete_own_account() is
  'Exclui a conta de quem chama, com todos os dados dela (cascata). Chamada pela Server Action deleteAccount.';

-- Como no keep_alive: tira o execute padrão e libera só para quem está logado.
revoke execute on function public.delete_own_account() from public, anon, authenticated;
grant execute on function public.delete_own_account() to authenticated;
