// The app's rules, kept free of React and storage so they can be tested directly.
import type { Answers, ExamResult, JobTier, Question, Unit } from "./types";

/** A unit quiz is passed only with a score above this percentage (3 of 4 passes, 2 of 4 does not). */
export const PASS_MARK_PCT = 70;
export const MINI_QUIZ_SIZE = 4;
export const QUESTION_COUNTS = [10, 20, 50, 100, 150, 200] as const;
/** Exams with up to this many questions are free. */
export const FREE_MAX_COUNT = 20;

/**
 * Paid question packs. A pack unlocks exams up to its size, so the 100-question pack also opens
 * the 50-question exam. The price per question falls as the pack grows, which nudges buyers to
 * the larger packs while keeping the first purchase small. 200 questions is capped at 100 ETB.
 */
export const PACKAGES = [
  { count: 50, priceEtb: 40 },
  { count: 100, priceEtb: 70 },
  { count: 150, priceEtb: 90 },
  { count: 200, priceEtb: 100 },
] as const;
export type Package = (typeof PACKAGES)[number];

/** The smallest pack that opens an exam of this size, or undefined for free or oversized exams. */
export const packageFor = (questionCount: number): Package | undefined =>
  PACKAGES.find((p) => p.count >= questionCount);

export const pricePerQuestion = (pack: Package) => pack.priceEtb / pack.count;
export const MIN_FONT_SIZE = 13;
export const MAX_FONT_SIZE = 19;

/** An exam needs a paid pack when it is above the free size and larger than the pack already bought. */
export const needsPremium = (questionCount: number, unlockedCount = 0) =>
  questionCount > FREE_MAX_COUNT && questionCount > unlockedCount;

export const scorePct = (correct: number, total: number) =>
  total === 0 ? 0 : Math.round((correct / total) * 100);

export const isPass = (pct: number) => pct > PASS_MARK_PCT;

/** With the quiz gate on, a unit opens only once the unit before it is completed. */
export function isUnitUnlocked(
  units: Unit[],
  completedUnitIds: string[],
  gateEnabled: boolean,
  index: number,
): boolean {
  if (!gateEnabled || index <= 0) return true;
  const previous = units[index - 1];
  return previous ? completedUnitIds.includes(previous.id) : true;
}

type Random = () => number;

/** Fisher-Yates shuffle that leaves the input untouched. */
export function shuffled<T>(items: readonly T[], random: Random = Math.random): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    const a = copy[i] as T;
    copy[i] = copy[j] as T;
    copy[j] = a;
  }
  return copy;
}

/** A unit quiz uses only that unit's own question bank, in a fresh order each time. */
export function pickMiniQuiz(bank: Question[], unitId: string, random: Random = Math.random): Question[] {
  return shuffled(
    bank.filter((q) => q.unitId === unitId),
    random,
  ).slice(0, MINI_QUIZ_SIZE);
}

export function countCorrect(questions: Question[], answers: Answers): number {
  return questions.reduce((sum, q, i) => (answers[i] === q.en.answer ? sum + 1 : sum), 0);
}

function examPool(bank: Question[], tier: JobTier): Question[] {
  const pool = tier === "All" ? bank : bank.filter((q) => q.tier === tier || q.tier === "All");
  return pool.length > 0 ? pool : bank;
}

/** How many different questions an exam for this tier can hold. */
export const availableQuestionCount = (bank: Question[], tier: JobTier) => examPool(bank, tier).length;

/** Questions for the chosen tier (plus those for all tiers), in random order and never repeated. */
export function buildExam(bank: Question[], tier: JobTier, count: number, random: Random = Math.random): Question[] {
  return shuffled(examPool(bank, tier), random).slice(0, count);
}

export function questionsByIds(bank: Question[], ids: string[]): Question[] {
  const byId = new Map(bank.map((q) => [q.id, q]));
  return ids.flatMap((id) => {
    const q = byId.get(id);
    return q ? [q] : [];
  });
}

/** One minute per question, never less than five minutes. */
export const examDurationSec = (questionCount: number) => Math.max(300, questionCount * 60);

export function gradeExam(questions: Question[], answers: Answers, jobTier: JobTier): ExamResult {
  const clusterStats: ExamResult["clusterStats"] = {};
  let correct = 0;
  questions.forEach((q, i) => {
    const right = answers[i] === q.en.answer;
    const stat = clusterStats[q.cluster] ?? { right: 0, total: 0 };
    stat.total += 1;
    if (right) {
      stat.right += 1;
      correct += 1;
    }
    clusterStats[q.cluster] = stat;
  });
  return {
    jobTier,
    correct,
    total: questions.length,
    scorePct: scorePct(correct, questions.length),
    clusterStats,
  };
}

export function formatSeconds(sec: number): string {
  const safe = Math.max(0, sec);
  const m = Math.floor(safe / 60);
  const s = safe % 60;
  return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
}

/** Local calendar day as YYYY-MM-DD. */
export function dayKey(date: Date): string {
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${date.getFullYear()}-${m}-${d}`;
}

/** The streak grows on consecutive days and starts again at 1 after a missed day. */
export function nextStreak(streakDays: number, lastStudyDay: string | null, today: Date): number {
  const todayKey = dayKey(today);
  if (lastStudyDay === todayKey) return Math.max(1, streakDays);
  const yesterday = new Date(today.getFullYear(), today.getMonth(), today.getDate() - 1);
  return lastStudyDay === dayKey(yesterday) ? streakDays + 1 : 1;
}
