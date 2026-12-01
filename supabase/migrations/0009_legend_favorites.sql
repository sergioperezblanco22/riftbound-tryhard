-- =============================================================================
-- Riftbound Competitive Tracker - Migracion 0009
-- Leyendas favoritas y filtrado por set
-- =============================================================================
-- Agrega columna is_favorite a las leyendas para poder marcarlas como favoritas
-- y que aparezcan primero en los listados.
-- =============================================================================

alter table public.legends
  add column if not exists is_favorite boolean not null default false;

create index if not exists idx_legends_is_favorite on public.legends (is_favorite desc);
