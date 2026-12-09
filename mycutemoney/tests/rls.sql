-- Run ONLY in a disposable Supabase staging project after supabase-setup.sql.
-- Uses synthetic users and rolls back all fixtures. Never run in production.
begin;
insert into auth.users(id,email) values
 ('11111111-1111-4111-8111-111111111111','mcm-a@example.invalid'),
 ('22222222-2222-4222-8222-222222222222','mcm-b@example.invalid');
set local role authenticated;
select set_config('request.jwt.claim.sub','11111111-1111-4111-8111-111111111111',true);
do $$
declare v bigint;
begin
 v:=public.mcm_v15_save(0,'{"entries":[],"lists":{"expense":[],"income":[]},"accounts":[]}'::jsonb);
 if v<>1 then raise exception 'FAIL initial version'; end if;
 begin
  perform public.mcm_v15_save(0,'{"entries":[],"lists":{},"accounts":[]}'::jsonb);
  raise exception 'FAIL stale write accepted';
 exception when serialization_failure then null;
 end;
 if (select count(*) from public.mcm_v15_vaults)<>1 then raise exception 'FAIL owner read'; end if;
 begin
  update public.mcm_v15_vaults set version=100;
  raise exception 'FAIL direct update accepted';
 exception when insufficient_privilege then null;
 end;
end $$;
select set_config('request.jwt.claim.sub','22222222-2222-4222-8222-222222222222',true);
do $$ begin
 if exists(select 1 from public.mcm_v15_vaults) then raise exception 'FAIL cross-user read'; end if;
 perform public.mcm_v15_save(0,'{"entries":[],"lists":{},"accounts":[]}'::jsonb);
 if (select count(*) from public.mcm_v15_vaults)<>1 then raise exception 'FAIL second owner'; end if;
end $$;
reset role;
set local role anon;
do $$ begin
 begin
  perform public.mcm_v15_save(0,'{}'::jsonb);
  raise exception 'FAIL anonymous RPC accepted';
 exception when insufficient_privilege then null;
 end;
 begin
  perform count(*) from public.mcm_v15_vaults;
  raise exception 'FAIL anonymous read accepted';
 exception when insufficient_privilege then null;
 end;
end $$;
reset role;
rollback;
-- If no exception was raised, all checks passed; fixtures were rolled back.
