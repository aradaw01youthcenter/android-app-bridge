import { FRAMEWORK_UNITS } from "@/data/framework";
import { dayKey, nextStreak } from "./logic";
import type { AppState } from "./types";

export function defaultState(name = ""): AppState {
  return {
    onboarded: false,
    user: {
      name,
      nameAm: "",
      isPremium: false,
      streakDays: 0,
      lastStudyDay: null,
      completedUnits: [],
    },
    prefs: {
      language: "bilingual",
      dailyGoalMin: 30,
      theme: "light",
      fontSize: 15,
      quizGateEnabled: true,
    },
    activeTab: "study",
    selectedUnitId: FRAMEWORK_UNITS[0]?.id ?? "",
    highlights: [],
    bookmarks: [],
    notes: [],
    examConfig: { jobTier: "Professional", questionCount: 10, lang: "bilingual", mode: "practice" },
    examSession: null,
    lastExamResult: null,
    supportMessages: [],
  };
}

/** Fills anything missing from a saved record with the defaults, so older saves keep working. */
export function mergeState(saved: Partial<AppState> | null, name = ""): AppState {
  const base = defaultState(name);
  if (!saved) return base;
  const merged: AppState = {
    ...base,
    ...saved,
    user: { ...base.user, ...saved.user },
    prefs: { ...base.prefs, ...saved.prefs },
    examConfig: { ...base.examConfig, ...saved.examConfig },
  };
  if (!FRAMEWORK_UNITS.some((u) => u.id === merged.selectedUnitId)) {
    merged.selectedUnitId = base.selectedUnitId;
  }
  if (merged.examSession && !Array.isArray(merged.examSession.questionIds)) {
    merged.examSession = null;
  }
  return merged;
}

/** Counts today as a study day. */
export function withTodayCounted(state: AppState, today: Date): AppState {
  const key = dayKey(today);
  if (state.user.lastStudyDay === key) return state;
  return {
    ...state,
    user: {
      ...state.user,
      streakDays: nextStreak(state.user.streakDays, state.user.lastStudyDay, today),
      lastStudyDay: key,
    },
  };
}
