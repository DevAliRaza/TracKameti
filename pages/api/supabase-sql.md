-- Create enum for participant status
create type public.kameti_participant_status as enum ('pending', 'submitted');

-- Kametis
create table if not exists public.kametis (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  amount_per_cycle numeric not null check (amount_per_cycle >= 0),
  frequency text not null check (frequency in ('monthly','weekly')),
  duration_months int not null check (duration_months > 0),
  created_by uuid not null references auth.users(id) on delete cascade,
  created_at timestamptz not null default now()
);

-- Participants
create table if not exists public.kameti_participants (
  id uuid primary key default gen_random_uuid(),
  kameti_id uuid not null references public.kametis(id) on delete cascade,
  user_email text not null,
  status public.kameti_participant_status not null default 'pending',
  created_at timestamptz not null default now()
);

-- Indexes
create index if not exists idx_kametis_created_by on public.kametis (created_by);
create index if not exists idx_kameti_participants_kameti on public.kameti_participants (kameti_id);
create index if not exists idx_kameti_participants_email on public.kameti_participants (user_email);

-- RLS
alter table public.kametis enable row level security;
alter table public.kameti_participants enable row level security;

-- Policies: Kametis
create policy if not exists "Owner can manage own kametis"
  on public.kametis for all
  using (auth.uid() = created_by)
  with check (auth.uid() = created_by);

create policy if not exists "Participants can view kametis"
  on public.kametis for select
  using (exists (
    select 1 from public.kameti_participants kp
    where kp.kameti_id = kametis.id
      and (kp.user_email = auth.jwt() ->> 'email')
  ));

-- Policies: Participants
create policy if not exists "Owner can manage participants"
  on public.kameti_participants for all
  using (exists (
    select 1 from public.kametis k where k.id = kameti_participants.kameti_id and k.created_by = auth.uid()
  ))
  with check (exists (
    select 1 from public.kametis k where k.id = kameti_participants.kameti_id and k.created_by = auth.uid()
  ));

create policy if not exists "Participant can view self"
  on public.kameti_participants for select
  using (user_email = auth.jwt() ->> 'email');

-- Helper function for dashboard: returns kametis and participants for current user (owner or participant)
create or replace function public.get_dashboard_kametis()
returns jsonb language plpgsql security definer as $$
begin
  return (
    select coalesce(jsonb_agg(k_data), '[]'::jsonb) from (
      select
        k.id,
        k.title,
        k.amount_per_cycle,
        k.frequency,
        k.duration_months,
        (
          select coalesce(jsonb_agg(jsonb_build_object(
            'id', kp.id,
            'user_email', kp.user_email,
            'status', kp.status
          )), '[]'::jsonb)
          from public.kameti_participants kp
          where kp.kameti_id = k.id
        ) as participants
      from public.kametis k
      where k.created_by = auth.uid()
         or exists (
           select 1 from public.kameti_participants kp2
           where kp2.kameti_id = k.id and kp2.user_email = auth.jwt() ->> 'email'
         )
      order by k.created_at desc
    ) as k_data
  );
end; $$;

-- Grant execute to authenticated
grant execute on function public.get_dashboard_kametis() to authenticated;
