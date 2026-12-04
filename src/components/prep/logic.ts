// The app's rules, kept free of React and storage so they can be tested directly.
import type { Answers, ExamResult, JobTier, Question, Unit } from "./types";

/** A unit quiz is passed only with a score above this percentage (3 of 4 passes, 2 of 4 does not). */
export const PASS_MARK_PCT = 70;
export const MINI_QUIZ_SIZE = 4;
export const QUESTION_COUNTS = [10, 20, 50, 100, 200] as const;
/** Exams with this many questions or more need the paid pass. */
export const PREMIUM_FROM_COUNT = 50;
export const PREMIUM_PRICE_ETB = 149;
export const MIN_FONT_SIZE = 13;
export const MAX_FONT_SIZE = 19;

export const needsPremium = (questionCount: number) => questionCount >= PREMIUM_FROM_COUNT;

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

/** The unit's own questions first, then its cluster, then the rest of the bank. */
export function pickMiniQuiz(bank: Question[], unitId: string): Question[] {
  const own = bank.filter((q) => q.unitId === unitId);
  const cluster = own[0]?.cluster;
  const sameCluster = bank.filter((q) => q.unitId !== unitId && q.cluster === cluster);
  const rest = bank.filter((q) => q.unitId !== unitId && q.cluster !== cluster);
  return [...own, ...sameCluster, ...rest].slice(0, MINI_QUIZ_SIZE);
}

export function countCorrect(questions: Question[], answers: Answers): number {
  return questions.reduce((sum, q, i) => (answers[i] === q.en.answer ? sum + 1 : sum), 0);
}

/** Questions for the chosen tier (plus those for all tiers), repeated until the count is reached. */
export function buildExam(bank: Question[], tier: JobTier, count: number): Question[] {
  const pool = tier === "All" ? bank : bank.filter((q) => q.tier === tier || q.tier === "All");
  const source = pool.length > 0 ? pool : bank;
  const questions: Question[] = [];
  for (let i = 0; i < count && source.length > 0; i++) {
    const q = source[i % source.length];
    if (q) questions.push(q);
  }
  return questions;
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
