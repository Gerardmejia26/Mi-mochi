create extension if not exists pgcrypto with schema extensions;
create extension if not exists pg_cron;
create extension if not exists pg_net;
create table public.mochi_books (
 id uuid primary key default gen_random_uuid(),
 rev bigint not null default 0,
 data jsonb,
 previous jsonb,
 changed timestamptz not null default now()
);
create table public.mochi_devices (
 digest text primary key,
 book uuid not null references public.mochi_books on delete cascade,
 subscription jsonb,
 last_slot text,
 joined timestamptz default now()
);
create index on public.mochi_devices(book);
create table public.mochi_invites (
 digest text primary key, book uuid not null references public.mochi_books on delete cascade,
 expires timestamptz not null
);
create index on public.mochi_invites(book);
create table public.mochi_config (
 id int primary key check(id=1), cron_key text not null default encode(extensions.gen_random_bytes(32),'hex'),
 vapid jsonb, url text
);
insert into public.mochi_config(id) values (1);
alter table public.mochi_books enable row level security;
alter table public.mochi_devices enable row level security;
alter table public.mochi_invites enable row level security;
alter table public.mochi_config enable row level security;
revoke all on public.mochi_books,public.mochi_devices,public.mochi_invites,public.mochi_config from public,anon,authenticated;
grant select,insert,update,delete on public.mochi_books,public.mochi_devices,public.mochi_invites,public.mochi_config to service_role;

create function public.mochi_claim(code_hash text, device_hash text)
returns uuid language plpgsql set search_path='' as $$
declare b uuid;
begin
 delete from public.mochi_invites where digest=code_hash and expires>now() returning book into b;
 if b is null then return null; end if;
 insert into public.mochi_devices(digest,book) values(device_hash,b);
 return b;
end $$;
revoke all on function public.mochi_claim(text,text) from public,anon,authenticated;
grant execute on function public.mochi_claim(text,text) to service_role;

create function public.mochi_first_device() returns text language plpgsql set search_path='' as $$
declare secret text:=encode(extensions.gen_random_bytes(16),'hex'); b uuid;
begin
 insert into public.mochi_books default values returning id into b;
 insert into public.mochi_invites(digest,book,expires) values
 (encode(extensions.digest(secret,'sha256'),'hex'),b,now()+interval '24 hours');
 return secret;
end $$;
revoke all on function public.mochi_first_device() from public,anon,authenticated;

-- Only a project administrator configures this URL. No client or cron secret appears in the job text.
select cron.schedule('mochi-supplements','* * * * *',$schedule$
 select net.http_post(url:=url, headers:=jsonb_build_object('Content-Type','application/json','x-mochi-cron',cron_key),
 body:='{"action":"tick"}'::jsonb,timeout_milliseconds:=30000)
 from public.mochi_config where id=1 and url is not null and exists (select 1 from public.mochi_devices where subscription is not null);
$schedule$);
