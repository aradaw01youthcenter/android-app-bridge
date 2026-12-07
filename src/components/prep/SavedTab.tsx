import { Button } from "@/components/ui/button";
import { useState } from "react";
import { FRAMEWORK_UNITS } from "@/data/framework";
import { usePrep } from "./context";
import { isUnitUnlocked } from "./logic";
import { Card, Choice, HIGHLIGHT_TEXT } from "./ui";

type SubTab = "highlights" | "bookmarks" | "notes";

function Empty({ children }: { children: string }) {
  return <Card className="p-5 text-center text-xs text-muted-foreground">{children}</Card>;
}

export function SavedTab() {
  const { state, update, toast } = usePrep();
  const [tab, setTab] = useState<SubTab>("highlights");
  const unitById = (id: string) => FRAMEWORK_UNITS.find((u) => u.id === id);

  function openUnit(unitId: string) {
    const idx = FRAMEWORK_UNITS.findIndex((u) => u.id === unitId);
    const open = isUnitUnlocked(
      FRAMEWORK_UNITS,
      state.user.completedUnits,
      state.prefs.quizGateEnabled,
      idx,
    );
    if (idx >= 0 && !open) {
      toast("Unlock previous unit quiz first or disable Quiz Gate.");
      return;
    }
    update((s) => ({ ...s, selectedUnitId: unitId, activeTab: "study" }));
  }

  return (
    <div className="space-y-3">
      <Card className="p-3">
        <h2 className="mb-2 text-sm font-extrabold">Saved Study Items / የተቀመጡ ማስታወሻዎች</h2>
        <div className="grid grid-cols-3 gap-1.5">
          <Choice active={tab === "highlights"} onClick={() => setTab("highlights")} className="py-2">
            🖍️ Highlights ({state.highlights.length})
          </Choice>
          <Choice active={tab === "bookmarks"} onClick={() => setTab("bookmarks")} className="py-2">
            🔖 Bookmarks ({state.bookmarks.length})
          </Choice>
          <Choice active={tab === "notes"} onClick={() => setTab("notes")} className="py-2">
            📝 Notes ({state.notes.length})
          </Choice>
        </div>
      </Card>

      {tab === "highlights" &&
        (state.highlights.length === 0 ? (
          <Empty>No highlights yet. Highlight text inside any Study unit.</Empty>
        ) : (
          state.highlights.map((h) => {
            const unit = unitById(h.unitId);
            const para = unit?.paragraphs.find((p) => p.id === h.paragraphId);
            return (
              <Card key={h.paragraphId} className="space-y-2 p-3.5">
                <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-2 text-[11px]">
                  <span className="truncate font-bold text-emphasis">{unit?.titleEn}</span>
                  <Button variant="plain" size="plain"
                    type="button"
                    onClick={() => {
                      update((s) => ({
                        ...s,
                        highlights: s.highlights.filter((x) => x.paragraphId !== h.paragraphId),
                      }));
                      toast("Highlight removed");
                    }}
                    className="font-bold text-danger"
                  >
                    Remove
                  </Button>
                </div>
                <p className="text-xs leading-relaxed">
                  <span className={HIGHLIGHT_TEXT[h.color]}>{para?.en}</span>
                </p>
                <Button variant="plain" size="plain"
                  type="button"
                  onClick={() => openUnit(h.unitId)}
                  className="text-[11px] font-bold underline"
                >
                  Open in Reader →
                </Button>
              </Card>
            );
          })
        ))}

      {tab === "bookmarks" &&
        (state.bookmarks.length === 0 ? (
          <Empty>No bookmarked units yet.</Empty>
        ) : (
          state.bookmarks.map((id) => {
            const unit = unitById(id);
            if (!unit) return null;
            return (
              <Card
                key={id}
                className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-2 p-3.5"
              >
                <div className="min-w-0">
                  <div className="text-xs font-extrabold">{unit.titleEn}</div>
                  <div className="text-[11px] text-muted-foreground">{unit.titleAm}</div>
                </div>
                <Button variant="plain" size="plain"
                  type="button"
                  onClick={() => openUnit(unit.id)}
                  className="shrink-0 rounded-xl bg-primary px-3 py-1.5 text-xs font-bold text-primary-foreground"
                >
                  Read
                </Button>
              </Card>
            );
          })
        ))}

      {tab === "notes" &&
        (state.notes.length === 0 ? (
          <Empty>No personal notes yet. Tap "+ Note" in the Study reader.</Empty>
        ) : (
          state.notes.map((n) => (
            <Card key={n.id} className="space-y-1.5 p-3.5">
              <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-2">
                <span className="truncate text-xs font-extrabold">{n.title}</span>
                <Button variant="plain" size="plain"
                  type="button"
                  onClick={() => {
                    update((s) => ({ ...s, notes: s.notes.filter((x) => x.id !== n.id) }));
                    toast("Note deleted");
                  }}
                  className="text-[11px] font-bold text-danger"
                >
                  Delete
                </Button>
              </div>
              <p className="text-xs leading-relaxed whitespace-pre-wrap text-muted-foreground">
                {n.body}
              </p>
              <div className="flex items-center justify-between gap-2 pt-1 text-[10px] opacity-75">
                <span className="min-w-0 truncate">{unitById(n.unitId)?.titleEn}</span>
                <span className="shrink-0">{n.updatedAt}</span>
              </div>
            </Card>
          ))
        ))}
    </div>
  );
}
