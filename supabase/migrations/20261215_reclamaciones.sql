-- Marcas de «reclamada» en Cobros (una fila por cada vez que se reclama una factura de Holded)
create table if not exists public.reclamaciones(
  id bigint generated always as identity primary key,
  doc text not null, fecha timestamptz not null default now(), quien text default '', nota text default ''
);
create index if not exists reclamaciones_doc on public.reclamaciones(doc);
alter table public.reclamaciones enable row level security;
create policy "admin lee reclamaciones" on public.reclamaciones for select using (privado.es_admin());
create policy "admin crea reclamaciones" on public.reclamaciones for insert with check (privado.es_admin());
create policy "admin borra reclamaciones" on public.reclamaciones for delete using (privado.es_admin());
