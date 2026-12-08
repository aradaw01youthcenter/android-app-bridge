import { Button } from "@/components/ui/button";
import { QUESTION_BANK } from "@/data/questions";
import { usePrep } from "./context";
import {
  QUESTION_COUNTS,
  availableQuestionCount,
  buildExam,
  examDurationSec,
  formatSeconds,
  needsPremium,
  packageFor,
  questionsByIds,
} from "./logic";
import type { ExamMode, JobTier, Language } from "./types";
import { Card, Choice } from "./ui";

const TIERS: { id: JobTier; label: string }[] = [
  { id: "Technician", label: "Technician / ቴክኒሽያን" },
  { id: "Professional", label: "Professional / ፕሮፌሽናል" },
  { id: "Leadership", label: "Leadership / ሥራ መሪ" },
  { id: "All", label: "All Tiers / ሁሉም ፈርጆች" },
];
const EXAM_LANGUAGES: { id: Language; label: string }[] = [
  { id: "am", label: "አማርኛ" },
  { id: "en", label: "English" },
  { id: "bilingual", label: "Bilingual" },
];
const MODES: { id: ExamMode; label: string }[] = [
  { id: "practice", label: "💡 Practice + Rationale" },
  { id: "timed", label: "⏱️ Timed Simulation" },
];

export function ExamTab() {
  const { state, update, openPremium, openLastResult } = usePrep();
  if (state.examSession) return <ExamRunner />;

  const cfg = state.examConfig;
  const { premiumQuestions } = state.user;
  const available = availableQuestionCount(QUESTION_BANK, cfg.jobTier);
  const setCfg = (change: Partial<typeof cfg>) =>
    update((s) => ({ ...s, examConfig: { ...s.examConfig, ...change } }));

  const tooMany = cfg.questionCount > available;

  function start() {
    if (tooMany) return;
    if (needsPremium(cfg.questionCount, premiumQuestions)) {
      openPremium(cfg.questionCount);
      return;
    }
    const questions = buildExam(QUESTION_BANK, cfg.jobTier, cfg.questionCount);
    update((s) => ({
      ...s,
      examSession: {
        jobTier: cfg.jobTier,
        lang: cfg.lang,
        mode: cfg.mode,
        questionIds: questions.map((q) => q.id),
        currentIdx: 0,
        answers: {},
        flagged: [],
        endsAt:
          cfg.mode === "timed" ? Date.now() + examDurationSec(questions.length) * 1000 : null,
      },
    }));
  }

  const last = state.lastExamResult;

  return (
    <div className="space-y-3">
      <div className="bg-exam-gradient rounded-2xl p-4 text-brand-foreground shadow">
        <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-2">
          <div className="min-w-0">
            <span className="text-[10px] font-bold tracking-wider text-gold uppercase">
              Mock Exam Simulator • ፈተና ውሰድ
            </span>
            <h2 className="text-base font-extrabold">Behavioral Competency Exam</h2>
          </div>
          <span
            className={
              premiumQuestions > 0
                ? "rounded-full bg-gold px-2.5 py-1 text-[10px] font-extrabold text-gold-foreground"
                : "rounded-full bg-brand-foreground/15 px-2.5 py-1 text-[10px] font-extrabold"
            }
          >
            {premiumQuestions > 0 ? `★ ${premiumQuestions} PACK` : "FREE TIER"}
          </span>
        </div>
        <p className="mt-1 text-[11px] opacity-85">
          Select your Job Tier below before starting. Questions span Work, People, Results &amp;
          Assessment Principles.
        </p>
      </div>

      <Card className="space-y-2 p-3.5">
        <div className="text-xs font-bold">1. Select Job Tier / የሥራ ፈርጅ ይምረጡ</div>
        <div className="grid grid-cols-2 gap-1.5">
          {TIERS.map((tier) => (
            <Choice
              key={tier.id}
              active={cfg.jobTier === tier.id}
              onClick={() => setCfg({ jobTier: tier.id })}
              className="px-2.5 py-2.5 text-left"
            >
              {tier.label}
            </Choice>
          ))}
        </div>
      </Card>

      <Card className="space-y-2 p-3.5">
        <div className="flex justify-between gap-2 text-xs font-bold">
          <span>2. Number of Questions / የጥያቄ ብዛት</span>
          <span className="shrink-0 text-[10px] text-gold-ink">50–200 Qs: Premium Packs</span>
        </div>
        <div className="grid grid-cols-3 gap-1.5">
          {QUESTION_COUNTS.map((count) => {
            const locked = needsPremium(count, premiumQuestions);
            const soon = count > available;
            return (
              <Choice
                key={count}
                active={cfg.questionCount === count}
                disabled={soon}
                aria-label={soon ? `${count} questions (coming soon)` : locked ? `${count} questions (Premium)` : `${count} questions`}
                onClick={() => (locked ? openPremium(count) : setCfg({ questionCount: count }))}
                className="py-2 font-extrabold disabled:opacity-40"
              >
                {count}
                {soon ? <span className="block text-[9px]">soon</span> : locked && <span className="block text-[9px]">🔒 {packageFor(count)?.priceEtb} ETB</span>}
              </Choice>
            );
          })}
        </div>
        <p className="text-[10px] text-muted-foreground">
          {available} different questions are available for this tier. Questions never repeat inside an exam.
        </p>
      </Card>

      <Card className="space-y-2.5 p-3.5">
        <div>
          <div className="mb-1.5 text-xs font-bold">3. Exam Language / የፈተና ቋንቋ</div>
          <div className="grid grid-cols-3 gap-1.5">
            {EXAM_LANGUAGES.map((l) => (
              <Choice
                key={l.id}
                active={cfg.lang === l.id}
                onClick={() => setCfg({ lang: l.id })}
                className="py-2"
              >
                {l.label}
              </Choice>
            ))}
          </div>
        </div>
        <div>
          <div className="mb-1.5 text-xs font-bold">4. Mode / የፈተና ሁኔታ</div>
          <div className="grid grid-cols-2 gap-1.5">
            {MODES.map((m) => (
              <Choice
                key={m.id}
                active={cfg.mode === m.id}
                onClick={() => setCfg({ mode: m.id })}
                className="px-2 py-2"
              >
                {m.label}
              </Choice>
            ))}
          </div>
        </div>
      </Card>

      <Button variant="plain" size="plain"
        type="button"
        onClick={start}
        disabled={tooMany}
        className="bg-action-gradient w-full rounded-2xl py-3.5 text-sm font-extrabold text-primary-foreground shadow-lg transition hover:opacity-95 disabled:opacity-50"
      >
        Start Exam ({cfg.jobTier} • {cfg.questionCount} Qs) →
      </Button>
      {tooMany && (
        <p role="status" className="text-center text-[11px] font-semibold text-danger">
          This tier has {available} questions for now. Choose a smaller exam.
        </p>
      )}

      {last && (
        <Card className="space-y-2 p-3.5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-extrabold">Last Exam Result / የመጨረሻ ውጤት</span>
            <span className="text-xs font-extrabold text-emphasis">{last.scorePct}%</span>
          </div>
          <div className="text-[11px] text-muted-foreground">
            Tier: <b>{last.jobTier}</b> • Correct:{" "}
            <b>
              {last.correct}/{last.total}
            </b>
          </div>
          <Button variant="plain" size="plain"
            type="button"
            onClick={openLastResult}
            className="text-xs font-bold text-emphasis underline"
          >
            View Cluster Breakdown
          </Button>
        </Card>
      )}
    </div>
  );
}

function ExamRunner() {
  const { state, update, finishExam, examRemainingSec } = usePrep();
  const sess = state.examSession;
  if (!sess) return null;
  const questions = questionsByIds(QUESTION_BANK, sess.questionIds);
  const q = questions[sess.currentIdx];
  if (!q) return null;

  const langKey = sess.lang === "am" ? "am" : "en";
  const text = q[langKey];
  const picked = sess.answers[sess.currentIdx];
  const isFlagged = sess.flagged.includes(sess.currentIdx);
  const showFeedback = sess.mode === "practice" && picked !== undefined;
  const isLast = sess.currentIdx === questions.length - 1;

  const patch = (change: Partial<typeof sess>) =>
    update((s) => (s.examSession ? { ...s, examSession: { ...s.examSession, ...change } } : s));
  const goTo = (idx: number) => patch({ currentIdx: idx });

  return (
    <div className="space-y-3">
      <Card className="flex items-center justify-between p-3 text-xs">
        <div>
          <span className="font-extrabold text-emphasis">{sess.jobTier}</span>
          <span className="text-muted-foreground">
            {" "}
            • Q{sess.currentIdx + 1}/{questions.length}
          </span>
        </div>
        <div className="flex items-center gap-2">
          {examRemainingSec !== null && (
            <span
              role="timer"
              aria-label="Time left"
              className="rounded-lg bg-gold-strong/20 px-2 py-0.5 font-extrabold text-gold-ink"
            >
              {formatSeconds(examRemainingSec)}
            </span>
          )}
          <Button variant="plain" size="plain"
            type="button"
            aria-pressed={isFlagged}
            onClick={() =>
              patch({
                flagged: isFlagged
                  ? sess.flagged.filter((i) => i !== sess.currentIdx)
                  : [...sess.flagged, sess.currentIdx],
              })
            }
            className="rounded-lg bg-muted px-2 py-0.5 font-bold"
          >
            {isFlagged ? "🚩 Flagged" : "🏳️ Flag"}
          </Button>
        </div>
      </Card>

      <div className="scroll-thin flex gap-1 overflow-x-auto pb-1">
        {questions.map((_, idx) => {
          const current = idx === sess.currentIdx;
          const flagged = sess.flagged.includes(idx);
          const answered = sess.answers[idx] !== undefined;
          return (
            <Button variant="plain" size="plain"
              key={idx}
              type="button"
              aria-label={`Go to question ${idx + 1}`}
              aria-current={current ? "true" : undefined}
              onClick={() => goTo(idx)}
              className={`h-8 w-8 shrink-0 rounded-lg border text-[11px] font-extrabold ${
                current
                  ? "border-primary bg-primary text-primary-foreground"
                  : flagged
                    ? "border-gold-strong bg-gold/30"
                    : answered
                      ? "border-success/40 bg-success/20"
                      : "border-border bg-muted"
              }`}
            >
              {idx + 1}
            </Button>
          );
        })}
      </div>

      <Card className="space-y-3 rounded-3xl p-4">
        <div className="text-[10px] font-bold text-muted-foreground uppercase">
          Cluster: {q.cluster} • Tier: {q.tier}
        </div>
        <p className="text-sm leading-snug font-bold">{text.q}</p>
        {sess.lang === "bilingual" && (
          <p className="text-xs font-semibold text-emphasis">{q.am.q}</p>
        )}

        <div className="space-y-2">
          {text.options.map((opt, idx) => {
            const selected = picked === idx;
            let style = "border-border bg-muted hover:border-primary";
            if (showFeedback) {
              if (idx === q.en.answer)
                style = "border-success bg-success text-success-foreground";
              else if (selected)
                style = "border-destructive bg-destructive text-destructive-foreground";
            } else if (selected) {
              style = "border-primary bg-primary text-primary-foreground";
            }
            return (
              <Button variant="plain" size="plain"
                key={idx}
                type="button"
                aria-pressed={selected}
                onClick={() => patch({ answers: { ...sess.answers, [sess.currentIdx]: idx } })}
                className={`w-full rounded-2xl border p-3 text-left text-xs font-semibold transition ${style}`}
              >
                <span className="mr-1.5 font-extrabold">{String.fromCharCode(65 + idx)}.</span>
                {opt}
                {sess.lang === "bilingual" && (
                  <span className="mt-0.5 block text-[11px] opacity-90">{q.am.options[idx]}</span>
                )}
              </Button>
            );
          })}
        </div>

        {showFeedback && (
          <div className="rounded-2xl border border-success/30 bg-success/10 p-3 text-xs">
            <div className="mb-0.5 font-extrabold text-emphasis">Rationale / ማብራሪያ</div>
            <div>{text.rationale}</div>
            {sess.lang === "bilingual" && (
              <div className="mt-1 text-[11px] opacity-90">{q.am.rationale}</div>
            )}
          </div>
        )}

        <div className="flex items-center justify-between pt-2">
          <Button variant="plain" size="plain"
            type="button"
            disabled={sess.currentIdx === 0}
            onClick={() => goTo(Math.max(0, sess.currentIdx - 1))}
            className="rounded-xl bg-muted px-3 py-2 text-xs font-bold disabled:opacity-35"
          >
            ← Prev
          </Button>
          {isLast ? (
            <Button variant="plain" size="plain"
              type="button"
              onClick={finishExam}
              className="rounded-xl bg-gold-strong px-4 py-2 text-xs font-extrabold text-gold-foreground"
            >
              Finish Exam ✓
            </Button>
          ) : (
            <Button variant="plain" size="plain"
              type="button"
              onClick={() => goTo(sess.currentIdx + 1)}
              className="rounded-xl bg-primary px-4 py-2 text-xs font-bold text-primary-foreground"
            >
              Next →
            </Button>
          )}
        </div>
      </Card>

      <Button variant="plain" size="plain"
        type="button"
        onClick={finishExam}
        className="w-full rounded-xl py-2 text-xs font-bold text-danger"
      >
        Submit &amp; End Exam Now
      </Button>
    </div>
  );
}
