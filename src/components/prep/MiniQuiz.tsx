import { Button } from "@/components/ui/button";
import { useMemo, useState } from "react";
import { FRAMEWORK_UNITS } from "@/data/framework";
import { QUESTION_BANK } from "@/data/questions";
import { usePrep } from "./context";
import { countCorrect, isPass, pickMiniQuiz, scorePct } from "./logic";
import type { Answers } from "./types";
import { Card } from "./ui";

export function MiniQuiz({ unitId, onExit }: { unitId: string; onExit: () => void }) {
  const { state, update, lang } = usePrep();
  const [round, setRound] = useState(0);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const questions = useMemo(() => pickMiniQuiz(QUESTION_BANK, unitId), [unitId, round]);
  const [idx, setIdx] = useState(0);
  const [answers, setAnswers] = useState<Answers>({});
  const [finished, setFinished] = useState(false);
  const unit = FRAMEWORK_UNITS.find((u) => u.id === unitId);
  const langKey = lang === "am" ? "am" : "en";
  const question = questions[idx];

  const correct = countCorrect(questions, answers);
  const pct = scorePct(correct, questions.length);
  const passed = isPass(pct);

  function submit() {
    setFinished(true);
    if (passed && !state.user.completedUnits.includes(unitId)) {
      update((s) => ({
        ...s,
        user: { ...s.user, completedUnits: [...s.user.completedUnits, unitId] },
      }));
    }
  }

  function retry() {
    setRound((r) => r + 1);
    setIdx(0);
    setAnswers({});
    setFinished(false);
  }

  if (questions.length === 0) {
    return (
      <Card className="space-y-3 rounded-3xl p-4 text-center">
        <p className="text-sm font-bold">No quiz questions for this unit yet.</p>
        <Button variant="plain" size="plain" type="button" onClick={onExit} className="w-full rounded-xl bg-primary py-2.5 text-xs font-extrabold text-primary-foreground">
          Back to Reader
        </Button>
      </Card>
    );
  }

  if (!finished && question) {
    const text = question[langKey];
    const selected = answers[idx];
    const isLast = idx === questions.length - 1;
    return (
      <Card className="space-y-3.5 rounded-3xl p-4">
        <div className="flex items-center justify-between">
          <span className="text-[11px] font-extrabold text-emphasis">
            UNIT QUIZ • Q{idx + 1}/{questions.length}
          </span>
          <Button variant="plain" size="plain" type="button" onClick={onExit} className="text-xs font-bold text-danger">
            Exit
          </Button>
        </div>
        <div className="text-xs font-bold text-muted-foreground">{unit?.titleEn}</div>

        <p className="text-sm leading-snug font-bold">{text.q}</p>
        {lang === "bilingual" && (
          <p className="text-xs font-semibold text-emphasis">{question.am.q}</p>
        )}

        <div className="space-y-2">
          {text.options.map((opt, i) => (
            <Button variant="plain" size="plain"
              key={i}
              type="button"
              aria-pressed={selected === i}
              onClick={() => setAnswers((a) => ({ ...a, [idx]: i }))}
              className={
                selected === i
                  ? "w-full rounded-2xl border border-primary bg-primary p-3 text-left text-xs font-semibold text-primary-foreground transition"
                  : "w-full rounded-2xl border border-border bg-muted p-3 text-left text-xs font-semibold transition hover:border-primary"
              }
            >
              <span className="mr-1.5 font-extrabold">{String.fromCharCode(65 + i)}.</span>
              {opt}
              {lang === "bilingual" && (
                <span className="mt-0.5 block text-[11px] opacity-85">
                  {question.am.options[i]}
                </span>
              )}
            </Button>
          ))}
        </div>

        <div className="flex justify-between pt-2">
          <Button variant="plain" size="plain"
            type="button"
            disabled={idx === 0}
            onClick={() => setIdx((i) => Math.max(0, i - 1))}
            className="rounded-xl bg-muted px-3.5 py-2 text-xs font-bold disabled:opacity-35"
          >
            ← Back
          </Button>
          {isLast ? (
            <Button variant="plain" size="plain"
              type="button"
              onClick={submit}
              className="rounded-xl bg-gold-strong px-4 py-2 text-xs font-extrabold text-gold-foreground"
            >
              Submit Quiz ✓
            </Button>
          ) : (
            <Button variant="plain" size="plain"
              type="button"
              onClick={() => setIdx((i) => i + 1)}
              className="rounded-xl bg-primary px-4 py-2 text-xs font-bold text-primary-foreground"
            >
              Next →
            </Button>
          )}
        </div>
      </Card>
    );
  }

  return (
    <Card className="space-y-3 rounded-3xl p-4">
      <div
        className={
          passed
            ? "rounded-2xl border border-success/30 bg-success/15 p-4 text-center"
            : "rounded-2xl border border-destructive/30 bg-destructive/15 p-4 text-center"
        }
      >
        <div className="mb-1 text-2xl">{passed ? "🎉" : "📚"}</div>
        <div className="text-xl font-extrabold">
          {pct}% ({correct}/{questions.length})
        </div>
        <div className={`mt-1 text-xs font-bold ${passed ? "text-emphasis" : "text-danger"}`}>
          {passed
            ? "PASSED (>70%) — Next Unit Unlocked!"
            : "BELOW 70% — Review & Retake to Unlock Next Unit"}
        </div>
      </div>

      <div className="scroll-thin max-h-64 space-y-2 overflow-y-auto">
        {questions.map((q, i) => {
          const picked = answers[i];
          const text = q[langKey];
          const right = picked === q.en.answer;
          return (
            <div key={q.id} className="space-y-1 rounded-2xl bg-muted p-3 text-xs">
              <div className="font-bold">
                {i + 1}. {text.q}
              </div>
              <div className={`font-bold ${right ? "text-emphasis" : "text-danger"}`}>
                Your answer: {picked !== undefined ? text.options[picked] : "Unanswered"}{" "}
                {right ? "✓" : `(Correct: ${text.options[q.en.answer] ?? ""})`}
              </div>
              <div className="text-[11px] text-muted-foreground">{text.rationale}</div>
            </div>
          );
        })}
      </div>

      <div className="flex gap-2 pt-1">
        <Button variant="plain" size="plain"
          type="button"
          onClick={retry}
          className="flex-1 rounded-xl bg-muted py-2.5 text-xs font-bold"
        >
          Retry Quiz
        </Button>
        <Button variant="plain" size="plain"
          type="button"
          onClick={onExit}
          className="flex-1 rounded-xl bg-primary py-2.5 text-xs font-extrabold text-primary-foreground"
        >
          Back to Reader
        </Button>
      </div>
    </Card>
  );
}
