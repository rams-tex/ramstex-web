-- Presupuestos de la gestión (productos de la web con foto, cantidad, marcaje y precio; cliente opcional)
create table if not exists public.presupuestos(
  id bigint generated always as identity primary key,
  numero text not null,
  cliente_id bigint references public.clientes(id) on delete set null,
  cliente text default '',
  titulo text default '',
  nota text default '',
  lineas jsonb not null default '[]',
  creado_por text default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
alter table public.presupuestos enable row level security;
create policy "equipo lee presupuestos" on public.presupuestos for select using (privado.es_equipo());
create policy "equipo crea presupuestos" on public.presupuestos for insert with check (privado.es_equipo());
create policy "equipo edita presupuestos" on public.presupuestos for update using (privado.es_equipo()) with check (privado.es_equipo());
create policy "equipo borra presupuestos" on public.presupuestos for delete using (privado.es_equipo());
