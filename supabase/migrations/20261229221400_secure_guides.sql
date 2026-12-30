-- Anyone can read guides. Only the server, using the secret key, can add or change them.
-- Add SUPABASE_SECRET_KEY to the app before running this, or new guides can't be saved.

alter table public.guides enable row level security;

drop policy if exists "Anyone can read guides" on public.guides;
create policy "Anyone can read guides"
  on public.guides for select
  to anon, authenticated
  using (true);

-- Removing the grants blocks writes even if an older policy still allows them.
revoke insert, update, delete, truncate, references, trigger
  on public.guides from anon, authenticated;

grant select on public.guides to anon, authenticated;
grant select, insert, update, delete on public.guides to service_role;
