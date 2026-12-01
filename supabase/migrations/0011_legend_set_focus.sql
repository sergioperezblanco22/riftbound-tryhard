-- =============================================================================
-- Riftbound Competitive Tracker - Migracion 0011
-- Poblar set_focus_id de las leyendas a partir de la URL de su imagen
-- =============================================================================
-- Las leyendas no tenian asignado el set al que pertenecen. La URL de la imagen
-- contiene el codigo del set (rad, ogn, sfd, unl, ven), asi que derivamos el
-- set_focus_id de ahi para que el filtro por set funcione en /sideboards.
-- =============================================================================

update public.legends set set_focus_id = (select id from public.sets where code = 'RAD') where image_url like '%/rad/%' and set_focus_id is null;
update public.legends set set_focus_id = (select id from public.sets where code = 'OGN') where image_url like '%/ogn/%' and set_focus_id is null;
update public.legends set set_focus_id = (select id from public.sets where code = 'SFD') where image_url like '%/sfd/%' and set_focus_id is null;
update public.legends set set_focus_id = (select id from public.sets where code = 'UNL') where image_url like '%/unl/%' and set_focus_id is null;
update public.legends set set_focus_id = (select id from public.sets where code = 'VEN') where image_url like '%/ven/%' and set_focus_id is null;
