-- Show alternatives only to a current link holder or an authorized staff session.
-- Never accept a dentist, duration or exception ID from public availability.
create function move_times(target uuid, starts timestamptz[])
returns setof timestamptz language sql stable security definer set search_path = '' as $$
  select s
  from public.visits original
  cross join unnest(starts) s
  where original.id = target and original.status = 'active'
    and (original.link_hash = current_setting('willow.key', true)
         or (select public.my_scope()) in ('desk', original.dentist_id))
    and s <> lower(original.period)
    and not exists (
      select 1 from public.visits v
      where v.dentist_id = original.dentist_id and v.status = 'active'
        and v.id <> original.id
        and v.period && tstzrange(s, s + (upper(original.period) - lower(original.period)), '[)')
    )
$$;
revoke all on function move_times(uuid, timestamptz[]) from public;
grant execute on function move_times(uuid, timestamptz[]) to willow_app;
