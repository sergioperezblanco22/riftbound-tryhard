import Link from "next/link";
import { ArrowLeftIcon, BookOpenIcon } from "lucide-react";

import { PageHeader } from "@/components/page-header";
import { Button } from "@/components/ui/button";
import { getFilterOptions, getMatchupSideboardNotes } from "@/lib/db/queries";
import type { LegendRow } from "@/lib/db/types";
import { SideboardRivalList } from "./SideboardRivalList";

export const metadata = { title: "Elegir rival" };

export default async function SideboardRivalPage({
  params,
}: { params: Promise<{ my_legend_id: string }> }) {
  const { my_legend_id } = await params;
  const options = await getFilterOptions();
  const notes = await getMatchupSideboardNotes(my_legend_id);

  const myLegend = options.legends.find((l) => l.id === my_legend_id);
  if (!myLegend) {
    return (
      <div className="flex flex-col items-center justify-center h-[60vh]">
        <p className="text-muted-foreground">Leyenda no encontrada.</p>
      </div>
    );
  }

  const sets = options.sets
    .filter((s) => s.active)
    .sort((a, b) => a.name.localeCompare(b.name));

  const rivals = options.legends
    .filter((l) => l.active && l.id !== my_legend_id)
    .sort((a, b) => a.name.localeCompare(b.name));

  const rivalIdsWithNotes = new Set(notes.map((n) => n.rival_legend_id));

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title={`Rival vs ${myLegend.name}`}
        description="Selecciona la leyenda rival para ver o anadir notas de sideboard."
        actions={
          <>
            <Button
              variant="outline"
              size="sm"
              nativeButton={false}
              render={<Link href="/sideboards" />}
            >
              <ArrowLeftIcon />
              Leyendas
            </Button>
            <Button
              variant="outline"
              size="sm"
              nativeButton={false}
              render={<Link href={`/sideboards/new?my_legend_id=${my_legend_id}`} />}
            >
              <BookOpenIcon />
              Nueva nota
            </Button>
          </>
        }
      />

      <SideboardRivalList
        myLegend={myLegend}
        rivals={rivals}
        sets={sets}
        rivalIdsWithNotes={rivalIdsWithNotes}
        myLegendId={my_legend_id}
      />
    </div>
  );
}
