export type Language = "am" | "en" | "bilingual";
export type Theme = "light" | "sepia" | "dark";
export type JobTier = "Technician" | "Professional" | "Leadership" | "All";
export type ExamMode = "timed" | "practice";
export type HighlightColor = "yellow" | "green" | "blue" | "pink";
export type Tab = "study" | "exam" | "saved" | "profile";

export interface Paragraph {
  id: string;
  en: string;
  am: string;
}

export interface Unit {
  id: string;
  part: string;
  partEn: string;
  partAm: string;
  cluster: string;
  clusterAm: string;
  order: number;
  titleEn: string;
  titleAm: string;
  summaryEn: string;
  summaryAm: string;
  paragraphs: Paragraph[];
}

export interface QuestionText {
  q: string;
  options: string[];
  answer: number;
  rationale: string;
}

export interface Question {
  id: string;
  unitId: string;
  cluster: string;
  tier: JobTier;
  en: QuestionText;
  am: QuestionText;
}

export interface Highlight {
  paragraphId: string;
  unitId: string;
  color: HighlightColor;
}

export interface Note {
  id: string;
  unitId: string;
  title: string;
  body: string;
  updatedAt: string;
}

export interface ExamConfig {
  jobTier: JobTier;
  questionCount: number;
  lang: Language;
  mode: ExamMode;
}

/** Answers are keyed by the question's position in the exam. */
export type Answers = Record<number, number>;

export interface ExamSession {
  jobTier: JobTier;
  lang: Language;
  mode: ExamMode;
  questionIds: string[];
  currentIdx: number;
  answers: Answers;
  flagged: number[];
  /** When a timed exam runs out, as a timestamp in milliseconds; null in practice mode. */
  endsAt: number | null;
}

export interface ExamResult {
  jobTier: JobTier;
  correct: number;
  total: number;
  scorePct: number;
  clusterStats: Record<string, { right: number; total: number }>;
}

export interface AppState {
  onboarded: boolean;
  user: {
    name: string;
    nameAm: string;
    /** The largest paid question pack bought (0 = free tier). */
    premiumQuestions: number;
    streakDays: number;
    lastStudyDay: string | null;
    completedUnits: string[];
  };
  prefs: {
    language: Language;
    dailyGoalMin: number;
    theme: Theme;
    fontSize: number;
    quizGateEnabled: boolean;
  };
  activeTab: Tab;
  selectedUnitId: string;
  highlights: Highlight[];
  bookmarks: string[];
  notes: Note[];
  examConfig: ExamConfig;
  examSession: ExamSession | null;
  lastExamResult: ExamResult | null;
  supportMessages: { msg: string; at: string }[];
}
