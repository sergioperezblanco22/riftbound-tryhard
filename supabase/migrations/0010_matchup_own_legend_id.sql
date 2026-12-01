-- =============================================================================
-- Riftbound Competitive Tracker - Migracion 0010
-- Agregar own_legend_id a get_matchup_matrix
-- =============================================================================
-- Agrega la columna own_legend_id a la función get_matchup_matrix para poder
-- mostrar el avatar de la leyenda propia en la matriz de matchups.
-- =============================================================================

create or replace function public.get_matchup_matrix(
  p_set_id uuid default null,
  p_deck_id uuid default null,
  p_deck_version_id uuid default null,
  p_event_id uuid default null,
  p_from timestamptz default null,
  p_to timestamptz default null,
  p_min_matches integer default 0
)
returns table (
  deck_id uuid,
  deck_name text,
  deck_version_id uuid,
  version_label text,
  version_number integer,
  own_legend_id uuid,
  own_legend_name text,
  opponent_legend_id uuid,
  opponent_legend_name text,
  matches bigint,
  wins bigint,
  losses bigint,
  draws bigint,
  winrate numeric
)
language sql
stable
as $$
  select
    deck_id,
    deck_name,
    deck_version_id,
    version_label,
    version_number,
    own_legend_id,
    own_legend_name,
    opponent_legend_id,
    opponent_legend_name,
    count(*)::bigint as matches,
    count(*) filter (where result = 'win')::bigint as wins,
    count(*) filter (where result = 'loss')::bigint as losses,
    count(*) filter (where result = 'draw')::bigint as draws,
    case
      when count(*) filter (where result in ('win', 'loss')) = 0 then null
      else round(
        100.0 * count(*) filter (where result = 'win')
        / count(*) filter (where result in ('win', 'loss')),
        1
      )
    end as winrate
  from public.matches_enriched
  where result in ('win', 'loss', 'draw')
    and opponent_legend_id is not null
    and deck_version_id is not null
    and (p_set_id is null or event_set_id = p_set_id)
    and (p_deck_id is null or deck_id = p_deck_id)
    and (p_deck_version_id is null or deck_version_id = p_deck_version_id)
    and (p_event_id is null or event_id = p_event_id)
    and (p_from is null or played_at >= p_from)
    and (p_to is null or played_at <= p_to)
    and (p_min_matches is null or count(*) >= p_min_matches)
  group by deck_id, deck_name, deck_version_id, version_label, version_number, own_legend_id, own_legend_name, opponent_legend_id, opponent_legend_name
  order by deck_name, version_number, opponent_legend_name
$$;
