-- A client cannot assert a dentist ID. Resolve a current session inside the database.
create function my_scope() returns text language sql stable security definer
set search_path = '' as $$
  select t.scope from public.session s join public.staff t on t.user_id=s."userId"
  where s.token=current_setting('willow.session',true) and s."expiresAt" > now()
$$;
revoke all on function my_scope() from public;
grant execute on function my_scope() to willow_app;

alter table visits enable row level security;
alter table visits force row level security;
create policy staff_access on visits for all to willow_app
  using ((select my_scope()) in ('desk',dentist_id))
  with check ((select my_scope()) in ('desk',dentist_id));
create policy visit_link on visits for select to willow_app
  using (status='active' and link_hash=(select current_setting('willow.key',true)));
create policy new_visit on visits for insert to willow_app
  with check (status='active' and link_hash=(select current_setting('willow.key',true)));
create policy cancel_visit on visits for update to willow_app
  using (status='active' and link_hash=(select current_setting('willow.key',true)))
  with check (status='cancelled' and link_hash=(select current_setting('willow.key',true)));

alter table outbox enable row level security;
alter table outbox force row level security;
create policy visible_mail on outbox for all to willow_app
  using (exists (select 1 from visits v where v.id=visit_id));

-- Public availability exposes only free candidate starts, never visit details.
create function open_times(d text, starts timestamptz[], minutes integer)
returns setof timestamptz language sql stable security definer set search_path = '' as $$
  select s from unnest(starts) s
  where not exists (
    select 1 from public.visits v where v.dentist_id=d and v.status='active'
    and v.period && tstzrange(s, s+make_interval(mins=>minutes),'[)')
  ) order by s
$$;
revoke all on function open_times(text,timestamptz[],integer) from public;
grant execute on function open_times(text,timestamptz[],integer) to willow_app;
