create or replace function public.reserve_login_attempt(
  p_ip_hash text,
  p_step smallint,
  p_now timestamptz default now()
)
returns table (attempt_id uuid, allowed boolean, locked_until timestamptz)
language plpgsql
set search_path = public
as $$
declare
  failure_count integer;
  active_lock timestamptz;
  next_lock timestamptz;
begin
  if p_step not in (1, 2) or length(btrim(p_ip_hash)) = 0 then
    raise exception 'invalid login attempt';
  end if;

  perform pg_advisory_xact_lock(hashtextextended(p_ip_hash || ':' || p_step::text, 0));

  select max(la.locked_until)
    into active_lock
    from public.login_attempts la
   where la.ip_hash = p_ip_hash
     and la.step = p_step
     and la.locked_until > p_now;

  if active_lock is not null then
    return query select null::uuid, false, active_lock;
    return;
  end if;

  select count(*)::integer
    into failure_count
    from public.login_attempts la
   where la.ip_hash = p_ip_hash
     and la.step = p_step
     and la.success = false
     and la.attempted_at > p_now - interval '15 minutes';

  if failure_count >= 5 then
    next_lock := p_now + case
      when failure_count < 10 then interval '5 minutes'
      when failure_count < 15 then interval '30 minutes'
      else interval '2 hours'
    end;

    update public.login_attempts la
       set locked_until = next_lock
     where la.id = (
       select recent.id
         from public.login_attempts recent
        where recent.ip_hash = p_ip_hash
          and recent.step = p_step
          and recent.success = false
        order by recent.attempted_at desc
        limit 1
     );

    return query select null::uuid, false, next_lock;
    return;
  end if;

  return query
  insert into public.login_attempts (ip_hash, step, success, attempted_at)
  values (p_ip_hash, p_step, false, p_now)
  returning id, true, null::timestamptz;
end;
$$;

create or replace function public.complete_login_attempt(
  p_attempt_id uuid,
  p_success boolean
)
returns void
language sql
set search_path = public
as $$
  update public.login_attempts
     set success = p_success
   where id = p_attempt_id;
$$;

revoke execute on function public.reserve_login_attempt(text, smallint, timestamptz) from public;
revoke execute on function public.complete_login_attempt(uuid, boolean) from public;
grant execute on function public.reserve_login_attempt(text, smallint, timestamptz) to service_role;
grant execute on function public.complete_login_attempt(uuid, boolean) to service_role;
