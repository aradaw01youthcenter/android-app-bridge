import {
  Component,
  Suspense,
  useCallback,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { useQueryClient, useSuspenseQuery } from "@tanstack/react-query";
import type { User } from "@supabase/supabase-js";
import { supabase } from "@/integrations/supabase/client";
import { useAuthUser } from "@/lib/auth-session";
import { QUESTION_BANK } from "@/data/questions";
import { Button } from "@/components/ui/button";
import { PrepContext } from "./context";
import { ExamTab } from "./ExamTab";
import { Frame, Splash } from "./Frame";
import { gradeExam, PACKAGES, packageFor, pricePerQuestion, questionsByIds, scorePct } from "./logic";
import { Onboarding } from "./Onboarding";
import { fetchProgress, saveProgress } from "./progress";
import { ProfileTab } from "./ProfileTab";
import { SavedTab } from "./SavedTab";
import { SignIn } from "./SignIn";
import { mergeState, withTodayCounted } from "./store";
import { StudyTab } from "./StudyTab";
import type { AppState, Language, Tab } from "./types";
import { Sheet } from "./ui";

class ProgressErrorBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  override state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  override render() {
    if (!this.state.failed) return this.props.children;
    return (
      <Frame>
        <div className="flex flex-1 flex-col items-center justify-center gap-4 px-5 text-center">
          <h1 className="text-lg font-bold">Your progress couldn't load</h1>
          <p className="text-sm text-muted-foreground">Check your connection and try again.</p>
          <Button onClick={() => window.location.reload()}>Try again</Button>
        </div>
      </Frame>
    );
  }
}

export default function PrepApp() {
  const user = useAuthUser();
  if (user === undefined) return <Splash />;
  if (!user) return <SignIn />;
  return (
    <ProgressErrorBoundary key={user.id}>
      <Suspense fallback={<Splash message="Loading your progress… / እድገትዎን በመጫን ላይ…" />}>
        <LoadProgress user={user} />
      </Suspense>
    </ProgressErrorBoundary>
  );
}

function LoadProgress({ user }: { user: User }) {
  const { data } = useSuspenseQuery({
    queryKey: ["study-progress", user.id],
    queryFn: () => fetchProgress(user.id),
    staleTime: Infinity,
    retry: 1,
  });
  return <StudyApp user={user} saved={data} />;
}

type Modal = { kind: "premium"; count: number } | { kind: "result" } | null;
type SaveStatus = "saved" | "saving" | "error";

function StudyApp({ user, saved }: { user: User; saved: Partial<AppState> | null }) {
  const queryClient = useQueryClient();
  const [state, setState] = useState(() => {
    const name = typeof user.user_metadata["full_name"] === "string" ? user.user_metadata["full_name"] : "";
    return withTodayCounted(mergeState(saved, name), new Date());
  });
  const latest = useRef(state);
  const pending = useRef<AppState | null>(null);
  const chain = useRef<Promise<void>>(Promise.resolve());
  const mounted = useRef(true);
  const [status, setStatus] = useState<SaveStatus>("saved");
  const [notice, setNotice] = useState<string | null>(null);
  const noticeTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [modal, setModal] = useState<Modal>(null);
  const [now, setNow] = useState(() => Date.now());
  const mainRef = useRef<HTMLElement | null>(null);

  const toast = useCallback((message: string) => {
    setNotice(message);
    if (noticeTimer.current) clearTimeout(noticeTimer.current);
    noticeTimer.current = setTimeout(() => setNotice(null), 3000);
  }, []);

  const flush = useCallback(() => {
    const snapshot = pending.current;
    if (!snapshot) return chain.current;
    pending.current = null;
    if (mounted.current) setStatus("saving");
    chain.current = chain.current.catch(() => {}).then(async () => {
      try {
        await saveProgress(user.id, snapshot);
        queryClient.setQueryData(["study-progress", user.id], snapshot);
        if (mounted.current && !pending.current) setStatus("saved");
      } catch {
        if (!pending.current) pending.current = snapshot;
        if (mounted.current) setStatus("error");
      }
    });
    return chain.current;
  }, [queryClient, user.id]);

  const update = useCallback((change: (s: AppState) => AppState) => {
    const next = change(latest.current);
    latest.current = next;
    pending.current = next;
    setState(next);
    setStatus("saving");
  }, []);

  useEffect(() => {
    mounted.current = true;
    pending.current = latest.current;
    void flush();
    return () => {
      mounted.current = false;
      if (noticeTimer.current) clearTimeout(noticeTimer.current);
    };
  }, [flush]);

  useEffect(() => {
    const timer = setTimeout(() => void flush(), 250);
    return () => clearTimeout(timer);
  }, [state, flush]);

  useEffect(() => {
    const handler = () => void flush();
    const onVisibility = () => {
      if (document.visibilityState === "hidden") handler();
    };
    window.addEventListener("online", handler);
    document.addEventListener("visibilitychange", onVisibility);
    return () => {
      window.removeEventListener("online", handler);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, [flush]);

  const finishExam = useCallback(() => {
    const sess = latest.current.examSession;
    if (!sess) return;
    const questions = questionsByIds(QUESTION_BANK, sess.questionIds);
    const result = gradeExam(questions, sess.answers, sess.jobTier);
    update((s) => ({ ...s, examSession: null, lastExamResult: result, activeTab: "exam" }));
    setModal({ kind: "result" });
  }, [update]);

  const endsAt = state.examSession?.endsAt ?? null;
  useEffect(() => {
    if (endsAt === null) return;
    const tick = () => {
      const time = Date.now();
      setNow(time);
      if (time >= endsAt) finishExam();
    };
    tick();
    const interval = setInterval(tick, 1000);
    return () => clearInterval(interval);
  }, [endsAt, finishExam]);

  useEffect(() => {
    mainRef.current?.scrollTo({ top: 0 });
  }, [state.activeTab, state.selectedUnitId, state.onboarded]);

  async function signOut() {
    await flush();
    if (pending.current) {
      toast("Your progress hasn't saved yet. Please reconnect before signing out.");
      return;
    }
    await queryClient.cancelQueries();
    queryClient.clear();
    const { error } = await supabase.auth.signOut();
    if (error) toast("Sign-out didn't work. Please try again.");
    else window.history.replaceState(null, "", "/");
  }

  const value = {
    state,
    lang: state.prefs.language,
    email: user.email ?? "",
    examRemainingSec: endsAt === null ? null : Math.max(0, Math.ceil((endsAt - now) / 1000)),
    update,
    toast,
    openWizard: () => update((s) => ({ ...s, onboarded: false })),
    openPremium: (count: number) => setModal({ kind: "premium", count }),
    openLastResult: () => setModal({ kind: "result" }),
    finishExam,
    signOut: () => void signOut(),
  };

  return (
    <PrepContext.Provider value={value}>
      <Frame theme={state.prefs.theme}>
        <header className="flex shrink-0 items-center justify-between px-5 pt-4 pb-3">
          <span className="text-xs font-extrabold text-emphasis">EthioCivil Prep</span>
          {status === "error" ? (
            <Button variant="plain" size="plain" onClick={() => void flush()} className="text-[10px] font-semibold text-danger">
              Not saved • Retry
            </Button>
          ) : (
            <span role="status" className="text-[10px] font-medium text-muted-foreground">
              {status === "saving" ? "Saving…" : "✓ Saved"}
            </span>
          )}
        </header>
        <main ref={mainRef} className="scroll-thin min-h-0 flex-1 overflow-y-auto px-4 pb-6">
          {!state.onboarded ? <Onboarding /> : state.activeTab === "exam" ? <ExamTab /> : state.activeTab === "saved" ? <SavedTab /> : state.activeTab === "profile" ? <ProfileTab /> : <StudyTab />}
        </main>
        {state.onboarded && <BottomNav tab={state.activeTab} lang={state.prefs.language} onSelect={(tab) => update((s) => ({ ...s, activeTab: tab }))} onSetup={value.openWizard} />}
        {notice && (
          <div role="status" className="absolute bottom-24 left-1/2 z-50 flex w-[90%] max-w-[360px] -translate-x-1/2 items-center justify-between gap-2 rounded-2xl border border-success/40 bg-brand px-4 py-2.5 text-xs font-medium text-brand-foreground shadow-xl">
            <span>{notice}</span>
            <Button variant="plain" size="plain" onClick={() => setNotice(null)} className="text-[11px] font-bold text-gold uppercase">OK</Button>
          </div>
        )}
        {modal?.kind === "premium" && (
          <Sheet label="Premium exam pass" onClose={() => setModal(null)}>
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="rounded-full bg-gold/25 px-2.5 py-0.5 text-[10px] font-extrabold text-gold-ink uppercase">Premium Exam Pass</span>
                <Button variant="plain" size="plain" aria-label="Close" onClick={() => setModal(null)}>✕</Button>
              </div>
              <h3 className="text-base font-extrabold">Unlock More Exam Questions (50–200 Qs)</h3>
              <p className="text-xs leading-relaxed text-muted-foreground">You selected <b>{modal.count} questions</b>. A pack also opens every smaller exam. Payments are not available yet; you can continue with the free exams.</p>
              <div className="space-y-1.5">
                {PACKAGES.map((pack) => {
                  const picked = packageFor(modal.count)?.count === pack.count;
                  return (
                    <div key={pack.count} className={`flex items-center justify-between rounded-2xl border p-3 text-xs ${picked ? "border-primary bg-primary/10" : "border-border bg-muted"}`}>
                      <span className="font-bold">{pack.count} questions<span className="block text-[10px] font-medium text-muted-foreground">{pricePerQuestion(pack).toFixed(2)} ETB per question</span></span>
                      <span className="text-base font-extrabold text-emphasis">{pack.priceEtb} ETB</span>
                    </div>
                  );
                })}
              </div>
              <Button variant="plain" size="plain" disabled className="w-full rounded-2xl bg-info px-4 py-3 text-xs font-extrabold text-info-foreground">Pay with Telebirr / በቴሌብር ይክፈሉ</Button>
              <Button variant="plain" size="plain" disabled className="w-full rounded-2xl bg-primary px-4 py-3 text-xs font-extrabold text-primary-foreground">Pay with Chapa (CBE / Bank / Card)</Button>
              <Button variant="plain" size="plain" onClick={() => setModal(null)} className="w-full rounded-xl bg-muted py-2.5 text-xs font-bold">Back to free exams</Button>
            </div>
          </Sheet>
        )}
        {modal?.kind === "result" && state.lastExamResult && (
          <Sheet label="Exam results" onClose={() => setModal(null)}>
            <div className="space-y-3">
              <div className="rounded-2xl bg-success/15 p-3 text-center">
                <div className="text-xs font-bold text-emphasis uppercase">{state.lastExamResult.jobTier} Tier Exam</div>
                <div className="mt-0.5 text-2xl font-extrabold">{state.lastExamResult.scorePct}%</div>
                <div className="text-xs text-muted-foreground">{state.lastExamResult.correct} of {state.lastExamResult.total} correct</div>
              </div>
              <div className="text-xs font-extrabold">Breakdown by Competency Cluster</div>
              <div>{Object.entries(state.lastExamResult.clusterStats).map(([cluster, stat]) => (
                <div key={cluster} className="flex items-center justify-between border-b border-border py-1.5 text-xs">
                  <span className="font-bold">{cluster}</span><span className="font-extrabold text-emphasis">{stat.right}/{stat.total} ({scorePct(stat.right, stat.total)}%)</span>
                </div>
              ))}</div>
              <Button variant="plain" size="plain" onClick={() => setModal(null)} className="w-full rounded-xl bg-primary py-2.5 text-xs font-extrabold text-primary-foreground">Done</Button>
            </div>
          </Sheet>
        )}
      </Frame>
    </PrepContext.Provider>
  );
}

function BottomNav({ tab, lang, onSelect, onSetup }: { tab: Tab; lang: Language; onSelect: (tab: Tab) => void; onSetup: () => void }) {
  const tabs: { id: Tab; icon: string; label: string }[] = [
    { id: "study", icon: "📖", label: lang === "am" ? "ጥናት" : lang === "en" ? "Study" : "Study/ጥናት" },
    { id: "exam", icon: "📝", label: lang === "am" ? "ፈተና" : lang === "en" ? "Exam" : "Exam/ፈተና" },
    { id: "saved", icon: "🔖", label: lang === "am" ? "የተቀመጡ" : "Saved" },
    { id: "profile", icon: "👤", label: lang === "am" ? "መገለጫ" : "Profile" },
  ];
  return (
    <nav aria-label="Main navigation" className="grid shrink-0 grid-cols-5 gap-1 border-t border-border bg-card px-2 pt-1.5 pb-[max(0.5rem,env(safe-area-inset-bottom))]">
      {tabs.map((item) => (
        <Button key={item.id} variant="plain" size="plain" aria-current={tab === item.id ? "page" : undefined} onClick={() => onSelect(item.id)} className={`flex min-h-12 flex-col items-center justify-center rounded-2xl py-1.5 text-[10px] font-semibold transition ${tab === item.id ? "bg-primary text-primary-foreground shadow-xs" : "text-muted-foreground"}`}>
          <span aria-hidden="true" className="mb-0.5 text-base leading-none">{item.icon}</span><span>{item.label}</span>
        </Button>
      ))}
      <Button variant="plain" size="plain" onClick={onSetup} className="flex min-h-12 flex-col items-center justify-center rounded-2xl py-1.5 text-[10px] font-semibold text-gold-ink">
        <span aria-hidden="true" className="mb-0.5 text-base leading-none">⚙️</span><span>{lang === "am" ? "ምርጫ" : "Setup"}</span>
      </Button>
    </nav>
  );
}
