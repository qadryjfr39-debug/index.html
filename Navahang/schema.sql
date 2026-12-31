-- NAVAHANG database and private file storage for Supabase
create extension if not exists pgcrypto;

create table if not exists public.tracks (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  title text not null check (char_length(title) between 1 and 100),
  artist_name text not null check (char_length(artist_name) between 1 and 100),
  album_name text not null check (char_length(album_name) between 1 and 100),
  description text not null default '' check (char_length(description) <= 500),
  cover_path text not null,
  audio_path text not null,
  is_public boolean not null default true,
  created_at timestamptz not null default now(),
  constraint owner_paths check (
    split_part(cover_path, '/', 1) = user_id::text
    and split_part(audio_path, '/', 1) = user_id::text
  )
);

create index if not exists tracks_public_created_idx
  on public.tracks(created_at desc) where is_public;
create index if not exists tracks_owner_created_idx
  on public.tracks(user_id, created_at desc);

alter table public.tracks enable row level security;

drop policy if exists "public read and owner read" on public.tracks;
create policy "public read and owner read"
  on public.tracks for select to anon, authenticated
  using (is_public or auth.uid() = user_id);

drop policy if exists "owner inserts own track" on public.tracks;
create policy "owner inserts own track"
  on public.tracks for insert to authenticated
  with check (auth.uid() = user_id);

drop policy if exists "owner updates own track" on public.tracks;
create policy "owner updates own track"
  on public.tracks for update to authenticated
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

drop policy if exists "owner deletes own track" on public.tracks;
create policy "owner deletes own track"
  on public.tracks for delete to authenticated
  using (auth.uid() = user_id);

grant select on public.tracks to anon, authenticated;
grant insert, update, delete on public.tracks to authenticated;

insert into storage.buckets(id, name, public, file_size_limit, allowed_mime_types) values
  ('covers', 'covers', false, 5242880, array['image/jpeg','image/png','image/webp']),
  ('audio', 'audio', false, 31457280, array['audio/mpeg','audio/mp3','audio/wav','audio/x-wav','audio/mp4','audio/aac','audio/ogg','audio/flac','audio/x-m4a'])
on conflict(id) do update set
  public = excluded.public,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "read public covers and own covers" on storage.objects;
create policy "read public covers and own covers"
  on storage.objects for select to anon, authenticated
  using (
    bucket_id = 'covers'
    and (
      (storage.foldername(name))[1] = auth.uid()::text
      or exists (
        select 1 from public.tracks t
        where t.is_public and t.cover_path = storage.objects.name
      )
    )
  );

drop policy if exists "read public audio and own audio" on storage.objects;
create policy "read public audio and own audio"
  on storage.objects for select to anon, authenticated
  using (
    bucket_id = 'audio'
    and (
      (storage.foldername(name))[1] = auth.uid()::text
      or exists (
        select 1 from public.tracks t
        where t.is_public and t.audio_path = storage.objects.name
      )
    )
  );

drop policy if exists "upload own covers" on storage.objects;
create policy "upload own covers"
  on storage.objects for insert to authenticated
  with check (bucket_id = 'covers' and (storage.foldername(name))[1] = auth.uid()::text);

drop policy if exists "update own covers" on storage.objects;
create policy "update own covers"
  on storage.objects for update to authenticated
  using (bucket_id = 'covers' and (storage.foldername(name))[1] = auth.uid()::text)
  with check (bucket_id = 'covers' and (storage.foldername(name))[1] = auth.uid()::text);

drop policy if exists "delete own covers" on storage.objects;
create policy "delete own covers"
  on storage.objects for delete to authenticated
  using (bucket_id = 'covers' and (storage.foldername(name))[1] = auth.uid()::text);

drop policy if exists "upload own audio" on storage.objects;
create policy "upload own audio"
  on storage.objects for insert to authenticated
  with check (bucket_id = 'audio' and (storage.foldername(name))[1] = auth.uid()::text);

drop policy if exists "update own audio" on storage.objects;
create policy "update own audio"
  on storage.objects for update to authenticated
  using (bucket_id = 'audio' and (storage.foldername(name))[1] = auth.uid()::text)
  with check (bucket_id = 'audio' and (storage.foldername(name))[1] = auth.uid()::text);

drop policy if exists "delete own audio" on storage.objects;
create policy "delete own audio"
  on storage.objects for delete to authenticated
  using (bucket_id = 'audio' and (storage.foldername(name))[1] = auth.uid()::text);
