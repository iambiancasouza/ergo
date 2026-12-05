-- =============================================================================
-- Ergo · foto do perfil
--
-- Cada pessoa pode trocar o avatar padrão (o Ergo acenando) por uma foto.
-- A foto fica no Storage, na pasta pública "avatars", em avatars/<id>/<arquivo>,
-- e profiles.avatar_path guarda o caminho dentro da pasta. Sem foto, é nulo.
-- =============================================================================

alter table public.profiles
  add column avatar_path text
    -- O caminho é montado pela Server Action; o check garante a pasta da própria pessoa.
    check (avatar_path is null or starts_with(avatar_path, id::text || '/'));

grant update (avatar_path) on public.profiles to authenticated;


-- -----------------------------------------------------------------------------
-- Pasta "avatars": pública para leitura (a foto abre por um link, sem login).
-- O navegador já envia a foto reduzida para 256 × 256 px em JPEG (uns 20 KB);
-- o limite de 1 MB e o tipo só JPEG barram qualquer outra coisa.
-- -----------------------------------------------------------------------------
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('avatars', 'avatars', true, 1048576, array['image/jpeg']);

-- Pública vale só para baixar pelo link. Listar, enviar e apagar passam pelas
-- policies abaixo: cada pessoa só mexe na pasta com o próprio id.
-- storage.foldername('<id>/foto.jpg') devolve {<id>}.
create policy "avatars: ver os próprios"
  on storage.objects for select to authenticated
  using (bucket_id = 'avatars' and (storage.foldername(name))[1] = (select auth.uid())::text);

create policy "avatars: enviar na própria pasta"
  on storage.objects for insert to authenticated
  with check (bucket_id = 'avatars' and (storage.foldername(name))[1] = (select auth.uid())::text);

create policy "avatars: apagar os próprios"
  on storage.objects for delete to authenticated
  using (bucket_id = 'avatars' and (storage.foldername(name))[1] = (select auth.uid())::text);
