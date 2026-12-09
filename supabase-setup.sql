-- ==========================================================================
-- THƯƠNG PET SPA — SUPABASE DATABASE SCHEMA (CHẠY 1 LẦN TRONG SQL EDITOR)
-- ==========================================================================

create table if not exists public.player_saves (
  user_id uuid primary key references auth.users(id) on delete cascade,
  shop_name text not null default '',
  day integer not null default 1,
  money integer not null default 500000,
  fame integer not null default 300,
  save_data jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

alter table public.player_saves enable row level security;

-- Mỗi người dùng chỉ được đọc / ghi bản lưu của chính mình
drop policy if exists "Users can read own save" on public.player_saves;
create policy "Users can read own save"
  on public.player_saves for select
  using (auth.uid() = user_id);

drop policy if exists "Users can insert own save" on public.player_saves;
create policy "Users can insert own save"
  on public.player_saves for insert
  with check (auth.uid() = user_id);

drop policy if exists "Users can update own save" on public.player_saves;
create policy "Users can update own save"
  on public.player_saves for update
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

drop policy if exists "Users can delete own save" on public.player_saves;
create policy "Users can delete own save"
  on public.player_saves for delete
  using (auth.uid() = user_id);

-- ==========================================================================
-- BẢNG XẾP HẠNG ONLINE (AN TOÀN: CHỈ TRẢ VỀ TÊN TIỆM, AVATAR, CHỈ SỐ)
-- ==========================================================================
create or replace function public.get_leaderboard(sort_by text default 'fame')
returns table (
  user_id uuid,
  shop_name text,
  avatar text,
  day integer,
  money integer,
  fame integer
)
language sql
security definer
set search_path = public
as $$
  select
    p.user_id,
    p.shop_name,
    coalesce(p.save_data->>'avatar', '🐾') as avatar,
    p.day,
    p.money,
    p.fame
  from public.player_saves p
  where length(trim(p.shop_name)) > 0
  order by
    case when sort_by = 'money' then p.money
         when sort_by = 'day' then p.day
         else p.fame end desc
  limit 50;
$$;

grant execute on function public.get_leaderboard(text) to anon, authenticated;
