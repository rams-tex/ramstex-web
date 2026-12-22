-- Albaranes de entrega (uno por producción; guardan una copia del cliente y las líneas para reimprimirlos igual)
create table if not exists public.albaranes(
  id bigint generated always as identity primary key,
  numero text not null,
  pedido_id bigint references public.pedidos(id) on delete set null,
  fecha date not null default current_date,
  valorado boolean not null default false,
  obs text default '',
  cliente jsonb not null default '{}',
  lineas jsonb not null default '[]',
  creado_por text default '',
  created_at timestamptz not null default now()
);
create index if not exists albaranes_pedido on public.albaranes(pedido_id);
alter table public.albaranes enable row level security;
create policy "equipo lee albaranes" on public.albaranes for select using (privado.es_equipo());
create policy "equipo crea albaranes" on public.albaranes for insert with check (privado.es_equipo());
create policy "equipo borra albaranes" on public.albaranes for delete using (privado.es_equipo());
