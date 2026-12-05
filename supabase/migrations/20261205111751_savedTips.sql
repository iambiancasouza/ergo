-- =============================================================================
-- Ergo · dicas salvas
--
-- A pessoa pode salvar a dica do dia e rever depois no Perfil. O texto das
-- dicas fica em content/tips/dailyTips.json; aqui fica só qual dica (tip_id,
-- o id do JSON) e em que dia ela foi salva.
-- =============================================================================

create table public.saved_tips (
  user_id  uuid not null default auth.uid() references auth.users (id) on delete cascade,
  tip_id   integer not null check (tip_id > 0),
  -- Dia local do usuário (fuso de profiles.timezone), não um instante.
  saved_on date not null,
  saved_at timestamptz not null default now(),
  primary key (user_id, tip_id)
);

alter table public.saved_tips enable row level security;

create policy "saved_tips: ler as próprias"
  on public.saved_tips for select to authenticated
  using ((select auth.uid()) = user_id);

create policy "saved_tips: salvar as próprias"
  on public.saved_tips for insert to authenticated
  with check ((select auth.uid()) = user_id);

create policy "saved_tips: apagar as próprias"
  on public.saved_tips for delete to authenticated
  using ((select auth.uid()) = user_id);

-- Sem update: salvar de novo não muda o dia, e remover é apagar a linha.
revoke all on public.saved_tips from anon, authenticated;
grant select, insert, delete on public.saved_tips to authenticated;
