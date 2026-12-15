-- Dónde está la producción cuando el pedido está en «En producción»
alter table public.pedidos add column if not exists taller text;
