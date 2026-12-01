"use client";

import Link from "next/link";
import { useState } from "react";

import { LegendAvatar } from "@/components/ui/legend-avatar";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import type { LegendRow, SetRow } from "@/lib/db/types";

interface SideboardRivalListProps {
  myLegend: LegendRow;
  rivals: LegendRow[];
  sets: SetRow[];
  rivalIdsWithNotes: Set<string>;
  myLegendId: string;
}

function deriveSetId(legend: LegendRow, sets: SetRow[]): string | null {
  if (legend.set_focus_id) return legend.set_focus_id;
  const m = legend.image_url?.match(/\/cards\/([a-z]+)\//);
  const code = m?.[1]?.toUpperCase();
  if (!code) return null;
  return sets.find((s) => s.code === code)?.id ?? null;
}

export function SideboardRivalList({
  myLegend,
  rivals,
  sets,
  rivalIdsWithNotes,
  myLegendId,
}: SideboardRivalListProps) {
  const [search, setSearch] = useState("");
  const [selectedSetId, setSelectedSetId] = useState<string>("all");

  const filtered = rivals.filter((rival) => {
    const matchesSearch = rival.name.toLowerCase().includes(search.toLowerCase());
    const rivalSet = deriveSetId(rival, sets);
    const matchesSet = selectedSetId === "all" || rivalSet === selectedSetId;
    return matchesSearch && matchesSet;
  });

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-end gap-2 flex-wrap">
        <Input
          id="sideboards-rival-search"
          placeholder="Buscar rival por nombre..."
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
      </div>

      {filtered.length === 0 && (
        <div className="flex flex-col items-center justify-center py-10 text-center">
          <p className="text-muted-foreground">
            No se encontraron rivales que coincidan con los filtros.
          </p>
        </div>
      )}

      {filtered.length > 0 && (
        <div className="grid gap-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6">
          {filtered.map((rival) => {
            const hasNote = rivalIdsWithNotes.has(rival.id);
            return (
              <Card
                key={rival.id}
                className={`cursor-pointer group transition-colors ${
                  hasNote
                    ? "border-emerald-500/50 bg-emerald-500/5"
                    : "hover:border-primary/50"
                } h-full relative`}
              >
                <CardHeader>
                  <CardTitle className="text-center text-sm font-medium">
                    {rival.name}
                  </CardTitle>
                </CardHeader>
                <CardContent className="flex flex-col items-center gap-2 p-4">
                  <Link
                    href={`/sideboards/${myLegendId}/${rival.id}`}
                    className="flex flex-col items-center gap-1"
                  >
                    <LegendAvatar
                      legend={{
                        ...rival,
                        image_url: rival.image_url ?? null,
                      }}
                      size="xl"
                    />
                    <span className="text-sm text-muted-foreground truncate">
                      {rival.title ?? rival.name}
                    </span>
                  </Link>
                  {hasNote && (
                    <span className="text-[0.65rem] text-emerald-600 dark:text-emerald-400 font-medium">
                      Notas guardadas
                    </span>
                  )}
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
