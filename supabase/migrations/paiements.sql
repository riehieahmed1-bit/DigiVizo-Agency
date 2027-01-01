-- Paiements en ligne (Flouci). Écrits par la fonction « paiement » ; l'administrateur crée et annule des liens, mais ne peut pas marquer un paiement comme payé.
create table public.payments (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  kind text not null default 'lien' check (kind in ('lien', 'pack')),
  label text not null check (char_length(label) between 3 and 160),
  amount integer not null check (amount between 1000 and 20000000), -- en millimes : 350 DT = 350000
  full_name text not null check (char_length(full_name) between 3 and 120),
  phone text not null check (char_length(phone) between 8 and 25),
  email text not null default '' check (email = '' or char_length(email) between 5 and 254),
  request_id uuid references public.project_requests (id) on delete set null,
  status text not null default 'attente' check (status in ('attente', 'paye', 'annule')),
  test boolean not null default false,
  flouci_id text check (char_length(flouci_id) <= 100),
  double_id text check (char_length(double_id) <= 100), -- second paiement reçu pour la même ligne : à rembourser
  method text not null default '' check (char_length(method) <= 30),
  paid_at timestamptz
);
create index payments_request_id_idx on public.payments (request_id);
alter table public.payments enable row level security;
revoke all on public.payments from anon, authenticated, service_role;
grant select, delete on public.payments to authenticated;
grant insert (label, amount, full_name, phone, email, request_id) on public.payments to authenticated;
grant update (status) on public.payments to authenticated;
grant select, insert, update on public.payments to service_role;
create policy "payments lecture admin" on public.payments for select to authenticated using ((select public.is_admin()));
create policy "payments creation admin" on public.payments for insert to authenticated with check ((select public.is_admin()));
create policy "payments annulation admin" on public.payments for update to authenticated using ((select public.is_admin()) and status <> 'paye') with check ((select public.is_admin()) and status in ('attente', 'annule'));
create policy "payments suppression admin" on public.payments for delete to authenticated using ((select public.is_admin()) and (status <> 'paye' or test));

-- Limite les essais par visiteur, sans toucher au compteur de l'assistant.
create function public.pay_hit(p_visitor text, p_hour integer) returns boolean language plpgsql set search_path to '' as $$
declare n integer;
begin
  insert into public.agent_usage as u (bucket, hits, expires_at)
    values ('pay:' || p_visitor || ':' || to_char(now(), 'YYYYMMDDHH24'), 1, now() + interval '2 hours')
    on conflict (bucket) do update set hits = u.hits + 1 returning u.hits into n;
  return n <= p_hour;
end $$;
revoke all on function public.pay_hit(text, integer) from public, anon, authenticated;
grant execute on function public.pay_hit(text, integer) to service_role;

-- Alerte sur les appareils de l'administrateur quand un paiement est confirmé.
create trigger alerte after update of status on public.payments for each row
  when (new.status = 'paye' and old.status <> 'paye') execute function public.alerte_nouvelle_ligne();
