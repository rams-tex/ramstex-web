-- Talleres externos (serigrafía, bordado…) gestionables desde la gestión
create table if not exists public.talleres(
  id bigint generated always as identity primary key,
  nombre text not null unique,
  contacto text default '', telefono text default '', email text default '', nota text default '',
  orden int default 0, created_at timestamptz default now()
);
alter table public.talleres enable row level security;
create policy "equipo lee talleres" on public.talleres for select using (privado.es_equipo());
create policy "equipo crea talleres" on public.talleres for insert with check (privado.es_equipo());
create policy "equipo edita talleres" on public.talleres for update using (privado.es_equipo()) with check (privado.es_equipo());
create policy "equipo borra talleres" on public.talleres for delete using (privado.es_equipo());
insert into public.talleres(nombre,orden) values ('Bordafer',1),('Bordats Rabassa',2),('Cinestamp',3),('Mabot',4) on conflict (nombre) do nothing;
alter table public.pedidos add column if not exists taller_desde timestamptz;
