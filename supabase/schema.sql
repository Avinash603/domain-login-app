-- Change the domain here if you change EXPO_PUBLIC_ALLOWED_DOMAIN.
create or replace function public.allowed_email(email text) returns boolean
language sql immutable as $$ select split_part(lower(email), '@', 2) = 'hbplus.fit' $$;

create table public.profiles (
  id uuid primary key references auth.users on delete cascade,
  email text not null,
  full_name text,
  role text not null default 'user' check (role in ('admin', 'user')),
  created_at timestamptz not null default now()
);

create or replace function public.handle_new_user() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if public.allowed_email(new.email) then
    insert into profiles (id, email, full_name)
    values (new.id, new.email, new.raw_user_meta_data->>'full_name');
  end if;
  return new;
end $$;

create trigger on_auth_user_created after insert on auth.users
for each row execute function public.handle_new_user();

create or replace function public.is_admin() returns boolean
language sql security definer stable set search_path = public as
$$ select exists (select 1 from profiles where id = auth.uid() and role = 'admin') $$;

-- Read only for clients: no insert/update/delete policies, so nobody can promote themselves.
alter table public.profiles enable row level security;
grant usage on schema public to authenticated;
grant select on public.profiles to authenticated;
create policy "read own or admin" on public.profiles for select to authenticated
using (public.allowed_email(auth.jwt()->>'email') and (id = auth.uid() or public.is_admin()));

-- Accounts that signed in before this script ran.
insert into public.profiles (id, email, full_name)
select id, email, raw_user_meta_data->>'full_name' from auth.users
where public.allowed_email(email);

-- Make yourself admin (run separately):
-- update public.profiles set role = 'admin' where email = 'you@hbplus.fit';
