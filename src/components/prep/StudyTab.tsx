import { Button } from "@/components/ui/button";
import { useState } from "react";
import { FRAMEWORK_UNITS } from "@/data/framework";
import { usePrep } from "./context";
import { isUnitUnlocked } from "./logic";
import { MiniQuiz } from "./MiniQuiz";
import type { HighlightColor, Unit } from "./types";
import {
  Bi,
  Card,
  HIGHLIGHT_COLORS,
  HIGHLIGHT_SWATCH,
  HIGHLIGHT_TEXT,
  Sheet,
  biInline,
  inputClass,
} from "./ui";

export function StudyTab() {
  const { state, update, toast, lang } = usePrep();
  const [query, setQuery] = useState("");
  const [quizUnitId, setQuizUnitId] = useState<string | null>(null);
  const [noteUnit, setNoteUnit] = useState<Unit | null>(null);

  const { completedUnits } = state.user;
  const gate = state.prefs.quizGateEnabled;
  const unlocked = (index: number) => isUnitUnlocked(FRAMEWORK_UNITS, completedUnits, gate, index);

  if (quizUnitId) return <MiniQuiz unitId={quizUnitId} onExit={() => setQuizUnitId(null)} />;

  const foundIdx = FRAMEWORK_UNITS.findIndex((u) => u.id === state.selectedUnitId);
  const currentIdx = foundIdx >= 0 ? foundIdx : 0;
  const unit = FRAMEWORK_UNITS[currentIdx];
  if (!unit) return null;
  const unitId = unit.id;
  const previousUnit = FRAMEWORK_UNITS[currentIdx - 1];
  const nextUnit = FRAMEWORK_UNITS[currentIdx + 1];
  const isCompleted = completedUnits.includes(unit.id);
  const isBookmarked = state.bookmarks.includes(unit.id);
  const progressPct = Math.round((completedUnits.length / FRAMEWORK_UNITS.length) * 100);

  const needle = query.trim().toLowerCase();
  const filtered = FRAMEWORK_UNITS.filter((u) => {
    if (!needle) return true;
    const hay = [
      u.titleEn,
      u.titleAm,
      u.summaryEn,
      u.summaryAm,
      u.cluster,
      ...u.paragraphs.flatMap((p) => [p.en, p.am]),
    ]
      .join(" ")
      .toLowerCase();
    return hay.includes(needle);
  });

  const select = (unitId: string) => update((s) => ({ ...s, selectedUnitId: unitId }));

  function goNext() {
    if (!nextUnit) return;
    if (!unlocked(currentIdx + 1)) {
      toast("Score >70% on this unit quiz to unlock the next unit!");
      return;
    }
    select(nextUnit.id);
  }

  function markComplete() {
    update((s) => ({
      ...s,
      selectedUnitId: nextUnit?.id ?? s.selectedUnitId,
      user: {
        ...s.user,
        completedUnits: s.user.completedUnits.includes(unitId)
          ? s.user.completedUnits
          : [...s.user.completedUnits, unitId],
      },
    }));
    toast("Section marked complete!");
  }

  function setHighlight(paragraphId: string, color: HighlightColor) {
    update((s) => ({
      ...s,
      highlights: [
        ...s.highlights.filter((h) => h.paragraphId !== paragraphId),
        { paragraphId, unitId: unitId, color },
      ],
    }));
    toast("Highlight saved");
  }

  function clearHighlight(paragraphId: string) {
    update((s) => ({
      ...s,
      highlights: s.highlights.filter((h) => h.paragraphId !== paragraphId),
    }));
    toast("Highlight removed");
  }

  function toggleBookmark() {
    update((s) => ({
      ...s,
      bookmarks: isBookmarked
        ? s.bookmarks.filter((id) => id !== unitId)
        : [...s.bookmarks, unitId],
    }));
    toast(isBookmarked ? "Bookmark removed" : "Bookmarked unit");
  }

  return (
    <div className="space-y-3">
      <div className="bg-brand-gradient rounded-2xl p-3.5 text-brand-foreground shadow">
        <div className="mb-1.5 flex items-center justify-between text-xs">
          <span className="font-bold">Framework Mastery • የማዕቀፍ ጥናት</span>
          <span className="font-extrabold text-gold">
            {completedUnits.length}/{FRAMEWORK_UNITS.length} ({progressPct}%)
          </span>
        </div>
        <div
          role="progressbar"
          aria-label="Units completed"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={progressPct}
          className="h-2 w-full overflow-hidden rounded-full bg-overlay/45"
        >
          <div
            className="h-full rounded-full bg-gold transition-all duration-300"
            style={{ width: `${progressPct}%` }}
          />
        </div>
        <div className="mt-1.5 flex items-center justify-between text-[10px] opacity-85">
          <span>
            Goal: {state.prefs.dailyGoalMin}m/day • 🔥 {state.user.streakDays}d streak
          </span>
          <span>Quiz Gate: {gate ? "ON (>70%)" : "OFF"}</span>
        </div>
      </div>

      <Card className="space-y-2 p-2.5">
        <div className="flex items-center gap-2">
          <span className="pl-1 text-sm">🔍</span>
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search units, Amharic / English..."
            aria-label="Search units"
            className="w-full min-w-0 bg-transparent text-xs font-medium outline-hidden"
          />
          {query && (
            <Button variant="plain" size="plain"
              type="button"
              aria-label="Clear search"
              onClick={() => setQuery("")}
              className="px-1.5 text-xs font-bold text-danger"
            >
              ✕
            </Button>
          )}
        </div>
        <div className="scroll-thin flex gap-1.5 overflow-x-auto pb-1">
          {filtered.length === 0 && (
            <span className="px-1 py-1.5 text-[11px] text-muted-foreground">No units found.</span>
          )}
          {filtered.map((u) => {
            const realIdx = FRAMEWORK_UNITS.indexOf(u);
            const canOpen = unlocked(realIdx);
            const done = completedUnits.includes(u.id);
            const active = u.id === unit.id;
            return (
              <Button variant="plain" size="plain"
                key={u.id}
                type="button"
                aria-current={active ? "true" : undefined}
                onClick={() => {
                  if (!canOpen) {
                    toast("Complete the previous unit quiz (>70%) or disable Quiz Gate.");
                    return;
                  }
                  select(u.id);
                }}
                className={`flex shrink-0 items-center gap-1 rounded-xl border px-2.5 py-1.5 text-[11px] font-bold transition ${
                  active
                    ? "border-primary bg-primary text-primary-foreground"
                    : canOpen
                      ? "border-border bg-muted hover:border-primary"
                      : "border-border bg-muted opacity-55"
                }`}
              >
                <span>{done ? "✅" : canOpen ? "📄" : "🔒"}</span>
                <span>
                  {u.order}. {u.cluster.split(" ")[0]}
                </span>
              </Button>
            );
          })}
        </div>
      </Card>

      <article
        className="space-y-3 rounded-3xl border border-border bg-card p-4 shadow-xs"
        style={{ fontSize: `${state.prefs.fontSize}px` }}
      >
        <div className="grid grid-cols-[minmax(0,1fr)_auto] items-start gap-2">
          <div className="min-w-0">
            <span className="mb-1 inline-block rounded-full bg-gold/20 px-2 py-0.5 text-[10px] font-extrabold text-gold-ink uppercase">
              {biInline(lang, unit.partEn, unit.partAm)}
            </span>
            <h2 className="text-base leading-snug font-extrabold">
              <Bi lang={lang} en={unit.titleEn} am={unit.titleAm} />
            </h2>
          </div>
          <Button variant="plain" size="plain"
            type="button"
            onClick={toggleBookmark}
            aria-pressed={isBookmarked}
            aria-label="Bookmark unit"
            className="shrink-0 rounded-xl bg-muted p-2 text-sm"
          >
            {isBookmarked ? "🔖" : "📑"}
          </Button>
        </div>

        {!unlocked(currentIdx) && previousUnit ? (
          <div className="space-y-2 rounded-2xl border border-gold-strong/30 bg-gold-strong/15 p-4 text-xs">
            <div className="font-extrabold text-gold-ink">
              🔒 Unit Locked by Quiz Gate (&gt;70% Required)
            </div>
            <p className="text-muted-foreground">
              Complete the previous unit's 4-question quiz with at least 3 of 4 correct to unlock
              this section, or turn off the Quiz Gate in Setup or Profile.
            </p>
            <Button variant="plain" size="plain"
              type="button"
              onClick={() => setQuizUnitId(previousUnit.id)}
              className="rounded-xl bg-primary px-3.5 py-2 font-bold text-primary-foreground"
            >
              Take Previous Unit Quiz
            </Button>
          </div>
        ) : (
          <>
            <div className="rounded-2xl bg-muted p-3 text-xs leading-relaxed">
              <div className="mb-0.5 font-bold text-emphasis">Key Focus / ዋና ትኩረት</div>
              <div>
                <Bi lang={lang} en={unit.summaryEn} am={unit.summaryAm} />
              </div>
            </div>

            <div className="space-y-3 leading-relaxed">
              {unit.paragraphs.map((p) => {
                const hl = state.highlights.find((h) => h.paragraphId === p.id);
                return (
                  <div
                    key={p.id}
                    className="rounded-2xl border border-transparent p-2.5 transition hover:border-primary/25"
                  >
                    <p>
                      <span className={hl ? HIGHLIGHT_TEXT[hl.color] : undefined}>
                        <Bi lang={lang} en={p.en} am={p.am} />
                      </span>
                    </p>
                    <div className="mt-1.5 flex items-center justify-between border-t border-border/60 pt-1.5 text-[11px]">
                      <div className="flex items-center gap-1.5">
                        <span className="opacity-60">Highlight:</span>
                        {HIGHLIGHT_COLORS.map((color) => (
                          <Button variant="plain" size="plain"
                            key={color}
                            type="button"
                            aria-label={`Highlight ${color}`}
                            aria-pressed={hl?.color === color}
                            onClick={() => setHighlight(p.id, color)}
                            className={`h-5 w-5 rounded-full border border-foreground/20 ${HIGHLIGHT_SWATCH[color]} ${
                              hl?.color === color ? "scale-110 ring-2 ring-primary" : ""
                            }`}
                          />
                        ))}
                        {hl && (
                          <Button variant="plain" size="plain"
                            type="button"
                            onClick={() => clearHighlight(p.id)}
                            className="ml-1 text-[10px] font-bold text-danger"
                          >
                            Clear
                          </Button>
                        )}
                      </div>
                      <Button variant="plain" size="plain"
                        type="button"
                        onClick={() => setNoteUnit(unit)}
                        className="font-bold text-emphasis"
                      >
                        + Note
                      </Button>
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="flex items-center justify-between gap-2 border-t border-border pt-2">
              <Button variant="plain" size="plain"
                type="button"
                disabled={!previousUnit}
                onClick={() => previousUnit && select(previousUnit.id)}
                className="rounded-xl bg-muted px-3 py-2.5 text-xs font-bold disabled:opacity-35"
              >
                ← Prev
              </Button>
              {gate ? (
                <Button variant="plain" size="plain"
                  type="button"
                  onClick={() => setQuizUnitId(unit.id)}
                  className="flex-1 rounded-xl bg-primary px-3 py-2.5 text-xs font-extrabold text-primary-foreground shadow transition hover:opacity-90"
                >
                  {isCompleted ? "✅ Retake Unit Quiz (4 Qs)" : "🎯 Complete & Take 4-Q Quiz"}
                </Button>
              ) : (
                <Button variant="plain" size="plain"
                  type="button"
                  onClick={markComplete}
                  className="flex-1 rounded-xl bg-primary px-3 py-2.5 text-xs font-extrabold text-primary-foreground shadow transition hover:opacity-90"
                >
                  {isCompleted ? "✅ Completed (Next →)" : "Mark Section Complete →"}
                </Button>
              )}
              <Button variant="plain" size="plain"
                type="button"
                disabled={!nextUnit}
                onClick={goNext}
                className="rounded-xl bg-muted px-3 py-2.5 text-xs font-bold disabled:opacity-35"
              >
                Next →
              </Button>
            </div>
          </>
        )}
      </article>

      {noteUnit && <NoteSheet unit={noteUnit} onClose={() => setNoteUnit(null)} />}
    </div>
  );
}

function NoteSheet({ unit, onClose }: { unit: Unit; onClose: () => void }) {
  const { update, toast } = usePrep();
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");

  function save() {
    const text = body.trim();
    if (!text) {
      toast("Please enter note text.");
      return;
    }
    const now = new Date();
    update((s) => ({
      ...s,
      notes: [
        {
          id: `note-${now.getTime()}`,
          unitId: unit.id,
          title: title.trim() || "Study Note",
          body: text,
          updatedAt: now.toLocaleDateString("en-US", {
            month: "short",
            day: "numeric",
            year: "numeric",
          }),
        },
        ...s.notes,
      ],
    }));
    onClose();
    toast("Study note saved!");
  }

  return (
    <Sheet label="Add study note" onClose={onClose}>
      <h3 className="mb-1 text-base font-extrabold">Add Study Note / ማስታወሻ ጨምር</h3>
      <p className="mb-3 text-[11px] text-muted-foreground">{unit.titleEn}</p>
      <input
        type="text"
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        maxLength={120}
        aria-label="Note title"
        placeholder="Note title (e.g., Key takeaway)"
        className={`${inputClass} mb-2 font-semibold`}
      />
      <textarea
        rows={3}
        value={body}
        onChange={(e) => setBody(e.target.value)}
        maxLength={2000}
        aria-label="Note text"
        placeholder="Write your study note or reflection..."
        className={`${inputClass} mb-3`}
      />
      <div className="flex gap-2">
        <Button variant="plain" size="plain"
          type="button"
          onClick={onClose}
          className="flex-1 rounded-xl bg-muted py-2.5 text-xs font-bold"
        >
          Cancel
        </Button>
        <Button variant="plain" size="plain"
          type="button"
          onClick={save}
          className="flex-1 rounded-xl bg-primary py-2.5 text-xs font-bold text-primary-foreground"
        >
          Save Note
        </Button>
      </div>
    </Sheet>
  );
}
