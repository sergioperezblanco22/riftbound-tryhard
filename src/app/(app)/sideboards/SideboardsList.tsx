"use client";

import Link from "next/link";
import { BookOpenIcon, SearchIcon, StarIcon, StarOffIcon } from "lucide-react";
import { useState } from "react";

import { LegendAvatar } from "@/components/ui/legend-avatar";
import { PageHeader } from "@/components/page-header";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import type { LegendRow, SetRow } from "@/lib/db/types";

interface SideboardsListProps {
  legends: LegendRow[];
  sets: SetRow[];
}

export default function SideboardsList({
  legends,
  sets,
}: SideboardsListProps) {
  const [search, setSearch] = useState("");
  const [selectedSetId, setSelectedSetId] = useState<string | null>(null);
  const [showFavorites, setShowFavorites] = useState(false);
  const [favoriteIds, setFavoriteIds] = useState<Set<string>>(new Set());

  const isFavorite = (legendId: string) => favoriteIds.has(legendId);

  const toggleFavorite = (legendId: string) => {
    setFavoriteIds((prev) => {
      const next = new Set(prev);
      if (next.has(legendId)) {
        next.delete(legendId);
      } else {
        next.add(legendId);
      }
      return next;
    });
  };

  const filtered = legends.filter((legend) => {
    const matchesSearch = legend.name.toLowerCase().includes(search.toLowerCase());
    const matchesSet = !selectedSetId || legend.set_focus_id === selectedSetId;
    const matchesFavorite = !showFavorites || isFavorite(legend.id);
    return matchesSearch && matchesSet && matchesFavorite;
  });

  const favorites = filtered.filter((l) => isFavorite(l.id));
  const nonFavorites = filtered.filter((l) => !isFavorite(l.id));

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-4">
        <div className="flex items-end gap-2">
          <Input
            id="sideboards-search"
            placeholder="Buscar leyenda por nombre..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-64"
          />
          <Select
            defaultValue=""
            onValueChange={setSelectedSetId}
          >
            <SelectTrigger className="w-48">
              <SelectValue placeholder="Filtrar por set" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="">Todos los sets</SelectItem>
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
            No se encontraron leyendas que coincidan con "{search}".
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
                    className="cursor-pointer group hover:border-primary/50 transition-colors h-full border-yellow-500/20"
                  >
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
                        <div className="relative group relative">
                          <LegendAvatar
                            legend={{
                              ...legend,
                              image_url: legend.image_url ?? null,
                            }}
                            size="xl"
                          />
                        </div>
                        <span className="text-sm text-muted-foreground truncate">
                          {legend.title ?? legend.name}
                        </span>
                      </Link>
                      <button
                        onClick={(e) => {
                          e.preventDefault();
                          toggleFavorite(legend.id);
                        }}
                        className="absolute top-2 right-2 w-6 h-6 rounded-full bg-white/80 border border-gray-200 hover:bg-yellow-400 hover:text-yellow-900 flex items-center justify-center transition-all"
                        title={isFavorite(legend.id) ? "Quitar de favoritos" : "Agregar a favoritos"}
                      >
                        <StarIcon size={14} className="text-yellow-500" />
                      </button>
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
                    className="cursor-pointer group hover:border-primary/50 transition-colors h-full"
                  >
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
                        <div className="relative group relative">
                          <LegendAvatar
                            legend={{
                              ...legend,
                              image_url: legend.image_url ?? null,
                            }}
                            size="xl"
                          />
                        </div>
                        <span className="text-sm text-muted-foreground truncate">
                          {legend.title ?? legend.name}
                        </span>
                      </Link>
                      <button
                        onClick={(e) => {
                          e.preventDefault();
                          toggleFavorite(legend.id);
                        }}
                        className="absolute top-2 right-2 w-6 h-6 rounded-full bg-white/80 border border-gray-200 hover:bg-yellow-400 hover:text-yellow-900 flex items-center justify-center transition-all"
                        title={isFavorite(legend.id) ? "Quitar de favoritos" : "Agregar a favoritos"}
                      >
                        <StarOffIcon size={14} className="text-gray-500" />
                      </button>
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
