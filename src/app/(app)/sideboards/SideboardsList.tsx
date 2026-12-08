"use client";

import Link from "next/link";
import { StarIcon, StarOffIcon } from "lucide-react";
import { useEffect, useState } from "react";

import { toggleLegendFavoriteAction } from "@/lib/db/actions";
import { LegendAvatar } from "@/components/ui/legend-avatar";
import { PageHeader } from "@/components/page-header";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { isSupabaseConfigured } from "@/lib/env";
import type { LegendRow, SetRow } from "@/lib/db/types";

interface SideboardsListProps {
  legends: LegendRow[];
  sets: SetRow[];
}

const FAVORITES_KEY = "rb:favorite_legends";

function deriveSetId(legend: LegendRow, sets: SetRow[]): string | null {
  if (legend.set_focus_id) return legend.set_focus_id;
  const m = legend.image_url?.match(/\/cards\/([a-z]+)\//);
  const code = m?.[1]?.toUpperCase();
  if (!code) return null;
  return sets.find((s) => s.code === code)?.id ?? null;
}

function readFavoritesFromLocalStorage(): Set<string> {
  if (typeof window === "undefined") return new Set();
  try {
    const raw = window.localStorage.getItem(FAVORITES_KEY);
    if (raw) return new Set(JSON.parse(raw) as string[]);
  } catch {
    // silencioso
  }
  return new Set();
}

function writeFavoritesToLocalStorage(ids: Set<string>) {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(FAVORITES_KEY, JSON.stringify([...ids]));
  } catch {
    // silencioso
  }
}

export default function SideboardsList({
  legends,
  sets,
}: SideboardsListProps) {
  const [search, setSearch] = useState("");
  const [selectedSetId, setSelectedSetId] = useState<string>("all");
  const [showFavorites, setShowFavorites] = useState(false);

  // Estado inicial: de los datos del servidor (is_favorite de DB o demo).
  const [favoriteIds, setFavoriteIds] = useState<Set<string>>(() =>
    new Set(legends.filter((l) => l.is_favorite).map((l) => l.id))
  );

  // Sincronizar favoritos desde localStorage tras la hidratacion.
  // En modo demo el servidor regenera el store con is_favorite=false; en modo
  // real la DB puede no tener el cambio si no hay sesion/RLS bloquea.
  // localStorage siempre es el respaldo de verdad.
  useEffect(() => {
    const stored = readFavoritesFromLocalStorage();
    if (stored.size > 0) {
      // Fusionar: lo que venga de DB + lo guardado en localStorage.
      const merged = new Set(favoriteIds);
      stored.forEach((id) => merged.add(id));
      setFavoriteIds(merged);
    }
  }, []);

  const isFavorite = (legendId: string) => favoriteIds.has(legendId);

  const toggleFavorite = async (legendId: string) => {
    const currently = isFavorite(legendId);
    const next = !currently;

    setFavoriteIds((prev) => {
      const n = new Set(prev);
      if (next) n.add(legendId);
      else n.delete(legendId);
      // Siempre respaldar en localStorage (modo demo y fallback si Supabase falla)
      writeFavoritesToLocalStorage(n);
      return n;
    });

    if (isSupabaseConfigured()) {
      try {
        await toggleLegendFavoriteAction(legendId, next);
      } catch {
        // Si falla (p. ej. sin sesion), localStorage ya tiene el cambio.
      }
    }
  };

  const filtered = legends.filter((legend) => {
    const matchesSearch = legend.name.toLowerCase().includes(search.toLowerCase());
    const legendSet = deriveSetId(legend, sets);
    const matchesSet = selectedSetId === "all" || legendSet === selectedSetId;
    const matchesFavorite = !showFavorites || isFavorite(legend.id);
    return matchesSearch && matchesSet && matchesFavorite;
  });

  const favorites = filtered.filter((l) => isFavorite(l.id));
  const nonFavorites = filtered.filter((l) => !isFavorite(l.id));

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-4">
        <div className="flex items-end gap-2 flex-wrap">
          <Input
            id="sideboards-search"
            placeholder="Buscar leyenda por nombre..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-64"
          />
          <Select
            value={selectedSetId}
            onValueChange={(v) => setSelectedSetId(v ?? "all")}
          >
            <SelectTrigger className="w-48">
              <SelectValue placeholder="Filtrar por set" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Todos los sets</SelectItem>
              {sets.map((set) => (
                <SelectItem key={set.id} value={set.id}>
                  {set.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Button
            variant={showFavorites ? "outline" : "ghost"}
            size="sm"
            onClick={() => setShowFavorites(!showFavorites)}
          >
            {showFavorites ? <StarIcon size={16} /> : <StarOffIcon size={16} />}
            Favoritos
          </Button>
        </div>
      </div>

      {filtered.length === 0 && (
        <div className="flex flex-col items-center justify-center py-10 text-center">
          <p className="text-muted-foreground">
            No se encontraron leyendas que coincidan con los filtros.
          </p>
        </div>
      )}

      {filtered.length > 0 && (
        <div>
          {favorites.length > 0 && (
            <>
              <div className="flex items-center gap-2 mb-4">
                <h2 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                  Favoritos
                </h2>
              </div>
              <div className="grid gap-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6">
                {favorites.map((legend) => (
                  <Card
                    key={legend.id}
                    className="cursor-pointer group hover:border-primary/50 transition-colors h-full border-yellow-500/20 relative"
                  >
                    <button
                      onClick={(e) => {
                        e.preventDefault();
                        toggleFavorite(legend.id);
                      }}
                      className="absolute top-2 right-2 z-10 w-7 h-7 rounded-full bg-white/90 border border-yellow-400 flex items-center justify-center transition-all hover:bg-yellow-400"
                      title="Quitar de favoritos"
                    >
                      <StarIcon size={14} className="text-yellow-500 fill-yellow-500" />
                    </button>
                    <CardHeader>
                      <CardTitle className="text-center text-sm font-medium text-yellow-500">
                        {legend.name}
                      </CardTitle>
                    </CardHeader>
                    <CardContent className="flex flex-col items-center gap-2 p-4">
                      <Link
                        href={`/sideboards/${legend.id}`}
                        className="flex flex-col items-center gap-2"
                      >
                        <LegendAvatar
                          legend={{
                            ...legend,
                            image_url: legend.image_url ?? null,
                          }}
                          size="xl"
                        />
                        <span className="text-sm text-muted-foreground truncate">
                          {legend.title ?? legend.name}
                        </span>
                      </Link>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </>
          )}
          {nonFavorites.length > 0 && (
            <>
              {favorites.length > 0 && (
                <div className="flex items-center gap-2 mb-4 mt-6">
                  <h2 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                    Todas las leyendas
                  </h2>
                </div>
              )}
              <div className="grid gap-3 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
                {nonFavorites.map((legend) => (
                  <Card
                    key={legend.id}
                    className="cursor-pointer group hover:border-primary/50 transition-colors h-full relative"
                  >
                    <button
                      onClick={(e) => {
                        e.preventDefault();
                        toggleFavorite(legend.id);
                      }}
                      className="absolute top-2 right-2 z-10 w-7 h-7 rounded-full bg-white/90 border border-gray-300 flex items-center justify-center transition-all hover:bg-yellow-400 hover:border-yellow-400"
                      title="Agregar a favoritos"
                    >
                      <StarOffIcon size={14} className="text-gray-400" />
                    </button>
                    <CardHeader>
                      <CardTitle className="text-center text-sm font-medium">
                        {legend.name}
                      </CardTitle>
                    </CardHeader>
                    <CardContent className="flex flex-col items-center gap-2 p-4">
                      <Link
                        href={`/sideboards/${legend.id}`}
                        className="flex flex-col items-center gap-2"
                      >
                        <LegendAvatar
                          legend={{
                            ...legend,
                            image_url: legend.image_url ?? null,
                          }}
                          size="xl"
                        />
                        <span className="text-sm text-muted-foreground truncate">
                          {legend.title ?? legend.name}
                        </span>
                      </Link>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </>
          )}
        </div>
      )}
    </div>
  );
}
