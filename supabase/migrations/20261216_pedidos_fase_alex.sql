-- Nueva columna del tablero «Alex» (producciones que lleva Alex aparte), después de «Entregado y facturado»
alter table public.pedidos drop constraint pedidos_fase_check;
alter table public.pedidos add constraint pedidos_fase_check check (fase = any (array['pedir','comprado','recibido','fuera','marcado','entregado','listo','facturado','alex']));
