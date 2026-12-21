-- Permiso de Cobros para personas del equipo que no son administradoras (Eli lleva los cobros)
alter table public.equipo add column if not exists cobros boolean not null default false;
update public.equipo set cobros = true where email = 'elipiblas@gmail.com';
create or replace function privado.ve_cobros() returns boolean language sql stable security definer set search_path to 'public' as $$
  select exists (select 1 from public.equipo where email = lower(coalesce(auth.jwt()->>'email','')) and (admin or cobros));
$$;
drop policy if exists "admin lee reclamaciones" on public.reclamaciones;
drop policy if exists "admin crea reclamaciones" on public.reclamaciones;
drop policy if exists "admin borra reclamaciones" on public.reclamaciones;
create policy "cobros lee reclamaciones" on public.reclamaciones for select using (privado.ve_cobros());
create policy "cobros crea reclamaciones" on public.reclamaciones for insert with check (privado.ve_cobros());
create policy "cobros borra reclamaciones" on public.reclamaciones for delete using (privado.ve_cobros());
