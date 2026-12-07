import { Button } from "@/components/ui/button";
import { usePrep } from "./context";
import { MAX_FONT_SIZE, MIN_FONT_SIZE } from "./logic";
import type { Language, Theme } from "./types";
import { Card, Choice } from "./ui";

const LANGUAGES: { id: Language; label: string }[] = [
  { id: "am", label: "አማርኛ" },
  { id: "en", label: "English" },
  { id: "bilingual", label: "Bilingual / ሁለቱም" },
];
const THEMES: { id: Theme; label: string }[] = [
  { id: "light", label: "☀️ Light" },
  { id: "sepia", label: "📜 Sepia" },
  { id: "dark", label: "🌙 Dark" },
];
const GOALS = [15, 30, 45, 60];

export function Onboarding() {
  const { state, update, toast } = usePrep();
  const { prefs } = state;
  const setPrefs = (change: Partial<typeof prefs>) =>
    update((s) => ({ ...s, prefs: { ...s.prefs, ...change } }));

  return (
    <div className="space-y-3.5 py-2">
      <div>
        <span className="text-[10px] font-bold tracking-wider text-emphasis uppercase">
          Study setup • የምርጫ ዝግጅት
        </span>
        <h2 className="text-base font-extrabold">Personalize Study Setup</h2>
      </div>

      <Card className="space-y-2 p-3.5">
        <div className="text-xs font-bold">1. Language / ቋንቋ</div>
        <div className="grid grid-cols-3 gap-1.5">
          {LANGUAGES.map((opt) => (
            <Choice
              key={opt.id}
              active={prefs.language === opt.id}
              onClick={() => setPrefs({ language: opt.id })}
              className="px-2 py-2 text-[11px]"
            >
              {opt.label}
            </Choice>
          ))}
        </div>
      </Card>

      <Card className="space-y-2 p-3.5">
        <div className="flex justify-between text-xs font-bold">
          <span>2. Daily Study Goal / ዕለታዊ ግብ</span>
          <span className="text-emphasis">{prefs.dailyGoalMin} min / ደቂቃ</span>
        </div>
        <div className="grid grid-cols-4 gap-1.5">
          {GOALS.map((m) => (
            <Choice
              key={m}
              active={prefs.dailyGoalMin === m}
              onClick={() => setPrefs({ dailyGoalMin: m })}
              className="py-2"
            >
              {m}m
            </Choice>
          ))}
        </div>
      </Card>

      <Card className="space-y-2.5 p-3.5">
        <div className="text-xs font-bold">3. Reader Theme &amp; Font / ገጽታ እና ፊደል</div>
        <div className="grid grid-cols-3 gap-1.5">
          {THEMES.map((th) => (
            <Choice
              key={th.id}
              active={prefs.theme === th.id}
              onClick={() => setPrefs({ theme: th.id })}
              className="py-2"
            >
              {th.label}
            </Choice>
          ))}
        </div>
        <div className="flex items-center justify-between pt-1">
          <span className="text-xs font-semibold text-muted-foreground">
            Font Size ({prefs.fontSize}px)
          </span>
          <div className="flex items-center gap-2">
            <Button variant="plain" size="plain"
              type="button"
              aria-label="Smaller text"
              onClick={() => setPrefs({ fontSize: Math.max(MIN_FONT_SIZE, prefs.fontSize - 1) })}
              className="h-8 w-8 rounded-xl bg-muted font-bold"
            >
              A-
            </Button>
            <Button variant="plain" size="plain"
              type="button"
              aria-label="Larger text"
              onClick={() => setPrefs({ fontSize: Math.min(MAX_FONT_SIZE, prefs.fontSize + 1) })}
              className="h-8 w-8 rounded-xl bg-muted font-bold"
            >
              A+
            </Button>
          </div>
        </div>
      </Card>

      <Card className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 p-3.5">
        <div className="min-w-0">
          <div className="text-xs font-bold">4. Section Quiz Gate (&gt;70% to Advance)</div>
          <div className="text-[11px] text-muted-foreground">
            4-question unit quiz after reading each section
          </div>
        </div>
        <Button variant="plain" size="plain"
          type="button"
          aria-pressed={prefs.quizGateEnabled}
          onClick={() => setPrefs({ quizGateEnabled: !prefs.quizGateEnabled })}
          className={
            prefs.quizGateEnabled
              ? "rounded-xl bg-success px-3.5 py-2 text-xs font-extrabold text-success-foreground"
              : "rounded-xl bg-muted px-3.5 py-2 text-xs font-extrabold text-muted-foreground"
          }
        >
          {prefs.quizGateEnabled ? "ENABLED" : "DISABLED"}
        </Button>
      </Card>

      <Button variant="plain" size="plain"
        type="button"
        onClick={() => {
          update((s) => ({ ...s, onboarded: true, activeTab: "study" }));
          toast("Preferences saved! Welcome to EthioCivil Prep.");
        }}
        className="bg-action-gradient w-full rounded-2xl py-3.5 text-sm font-extrabold text-primary-foreground shadow-lg transition hover:opacity-95"
      >
        Start Studying / ጥናት ጀምር →
      </Button>
    </div>
  );
}
