drop policy if exists "Allow public insert" on public.guides;
drop policy if exists "Allow public update" on public.guides;
drop policy if exists "Allow public read" on public.guides;
revoke maintain on public.guides from anon, authenticated;
