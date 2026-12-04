import { createContext, useContext } from "react";
import type { AppState, Language } from "./types";

export interface PrepContextValue {
  state: AppState;
  lang: Language;
  email: string;
  /** Seconds left in a timed exam; null when no timed exam is running. */
  examRemainingSec: number | null;
  update: (change: (state: AppState) => AppState) => void;
  toast: (message: string) => void;
  openWizard: () => void;
  openPremium: (requestedCount: number) => void;
  openLastResult: () => void;
  finishExam: () => void;
  signOut: () => void;
}

export const PrepContext = createContext<PrepContextValue | null>(null);

export function usePrep(): PrepContextValue {
  const value = useContext(PrepContext);
  if (!value) throw new Error("usePrep must be used inside PrepApp");
  return value;
}
