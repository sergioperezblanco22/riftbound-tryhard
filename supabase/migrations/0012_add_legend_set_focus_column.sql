-- =============================================================================
-- Riftbound Competitive Tracker - Migracion 0012
-- Agregar y poblar set_focus_id en public.legends
-- =============================================================================
-- Agrega la columna set_focus_id (referencia a public.sets) y la puebla
-- derivando el codigo del set desde la URL de la imagen de cada leyenda.
-- Esto hace funcionar el filtro por set en /sideboards con datos reales.
-- =============================================================================

alter table public.legends
  add column if not exists set_focus_id uuid references public.sets(id);

create index if not exists idx_legends_set_focus_id on public.legends (set_focus_id);

update public.legends
set set_focus_id = (select id from public.sets where code = 'RAD')
where image_url like '%/rad/%' and set_focus_id is null;

update public.legends
set set_focus_id = (select id from public.sets where code = 'OGN')
where image_url like '%/ogn/%' and set_focus_id is null;

update public.legends
set set_focus_id = (select id from public.sets where code = 'SFD')
where image_url like '%/sfd/%' and set_focus_id is null;

update public.legends
set set_focus_id = (select id from public.sets where code = 'UNL')
where image_url like '%/unl/%' and set_focus_id is null;

update public.legends
set set_focus_id = (select id from public.sets where code = 'VEN')
where image_url like '%/ven/%' and set_focus_id is null;
