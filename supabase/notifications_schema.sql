-- Create Notifications Table
create table if not exists public.notifications (
  id uuid primary key default gen_random_uuid(),
  target_user_id uuid not null references public.staffs(staff_id) on delete cascade,
  from_user_id uuid references public.staffs(staff_id) on delete set null,
  message text not null,
  type text not null,
  is_read boolean not null default false,
  created_at timestamp with time zone default now(),
  updated_at timestamp with time zone,
  is_archived boolean not null default false
);

create index if not exists notifications_target_user_id_idx on public.notifications (target_user_id);
create index if not exists notifications_is_read_idx on public.notifications (is_read);

alter table public.notifications enable row level security;

-- Policy: Users can only see their own notifications
drop policy if exists "Users can view their own notifications" on public.notifications;
create policy "Users can view their own notifications"
on public.notifications
for select
to authenticated
using (auth.uid()::text = target_user_id::text);

-- Policy: System can manage notifications (assuming service_role or defined functions)
-- For now, allow internal updates if needed, or leave restricted.
