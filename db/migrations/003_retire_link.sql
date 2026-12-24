-- PostgreSQL also checks SELECT visibility on the new version of an updated row.
-- Permit the retiring transaction to see its own change, then expire access.
alter table visits add column retired_in xid8;
grant update (retired_in) on visits to willow_app;
alter policy visit_link on visits using (
  link_hash=(select current_setting('willow.key',true))
  and (status='active' or retired_in=pg_current_xact_id_if_assigned())
);
alter policy cancel_visit on visits with check (
  status='cancelled' and retired_in=pg_current_xact_id()
  and link_hash=(select current_setting('willow.key',true))
);
