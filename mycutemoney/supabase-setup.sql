-- MyCuteMoney v15. Review and execute in a NEW staging Supabase project first.
-- No changes were applied by the authoring process.
begin;
create table public.mcm_v15_vaults (
 user_id uuid primary key references auth.users(id) on delete cascade,
 version bigint not null default 0 check(version >= 0),
 payload jsonb not null check(jsonb_typeof(payload) = 'object' and octet_length(payload::text) <= 8388608),
 updated_at timestamptz not null default now()
);
alter table public.mcm_v15_vaults enable row level security;
revoke all on public.mcm_v15_vaults from anon, authenticated;
grant select on public.mcm_v15_vaults to authenticated;
create policy mcm_v15_owner_read on public.mcm_v15_vaults
 for select to authenticated using ((select auth.uid()) = user_id);
-- Atomic compare-and-swap, scoped ONLY to the authenticated user.
-- No table write grants: clients cannot bypass version checks through REST.
create function public.mcm_v15_save(p_expected bigint,p_payload jsonb)
returns bigint language plpgsql security definer set search_path = ''
as $$
declare v_uid uuid := auth.uid(); v_next bigint;
begin
 if v_uid is null then raise exception 'authentication required' using errcode='42501'; end if;
 if p_expected is null or p_expected < 0 then raise exception 'invalid version'; end if;
 if p_payload is null or jsonb_typeof(p_payload) <> 'object'
 or jsonb_typeof(p_payload->'entries') is distinct from 'array'
 or jsonb_typeof(p_payload->'lists') is distinct from 'object'
 or jsonb_typeof(p_payload->'accounts') is distinct from 'array'
 or octet_length(p_payload::text)>8388608 then raise exception 'invalid payload'; end if;
 insert into public.mcm_v15_vaults(user_id,payload)
 values(v_uid,'{"entries":[],"lists":{"expense":[],"income":[]},"accounts":[]}'::jsonb)
 on conflict(user_id) do nothing;
 update public.mcm_v15_vaults set payload=p_payload,version=version+1,updated_at=now()
 where user_id=v_uid and version=p_expected returning version into v_next;
 if not found then raise exception 'sync conflict: reload remote version' using errcode='40001'; end if;
 return v_next;
end;
$$;
revoke all on function public.mcm_v15_save(bigint,jsonb) from public, anon;
grant execute on function public.mcm_v15_save(bigint,jsonb) to authenticated;
commit;
