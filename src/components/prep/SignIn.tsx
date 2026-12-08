import { Button } from "@/components/ui/button";
import { useState } from "react";
import { Capacitor } from "@capacitor/core";
import { lovable } from "@/integrations/lovable";
import { supabase } from "@/integrations/supabase/client";
import { BrandHeader, Frame } from "./Frame";
import { Card, inputClass } from "./ui";

export function SignIn() {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [info, setInfo] = useState<string | null>(null);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [creating, setCreating] = useState(false);
  // Google sign-in goes through Lovable's hosted page, which the installed Android app does not have.
  const native = Capacitor.isNativePlatform();

  async function handleEmail(e: { preventDefault: () => void }) {
    e.preventDefault();
    setError(null);
    setInfo(null);
    const address = email.trim();
    if (!address || password.length < 6) {
      setError("Enter your email and a password of at least 6 characters. / ኢሜይልዎን እና ቢያንስ 6 ቁምፊዎች ያለው የይለፍ ቃል ያስገቡ።");
      return;
    }
    setBusy(true);
    if (creating) {
      const { data, error: err } = await supabase.auth.signUp({ email: address, password });
      setBusy(false);
      if (err) {
        setError("Could not create the account. Try again, or sign in if you already have one. / አካውንት መፍጠር አልተቻለም። እንደገና ይሞክሩ፤ አካውንት ካለዎት ይግቡ።");
        return;
      }
      if (!data.session) {
        setInfo("Account created. Check your email to confirm it, then sign in. / አካውንት ተፈጥሯል። ለማረጋገጥ ኢሜይልዎን ይመልከቱ፤ ከዚያ ይግቡ።");
        setCreating(false);
      }
      return;
    }
    const { error: err } = await supabase.auth.signInWithPassword({ email: address, password });
    setBusy(false);
    if (err) {
      setError("Email or password is not correct. / ኢሜይሉ ወይም የይለፍ ቃሉ ትክክል አይደለም።");
    }
  }

  async function handleGoogle() {
    setBusy(true);
    setError(null);
    const result = await lovable.auth.signInWithOAuth("google", {
      redirect_uri: window.location.origin,
    });
    if (result.error) {
      setError("Sign-in didn't work. Please try again. / መግባት አልተሳካም። እባክዎ እንደገና ይሞክሩ።");
      setBusy(false);
      return;
    }
    if (result.redirected) return;
    setBusy(false);
  }

  return (
    <Frame>
      <main className="scroll-thin flex-1 space-y-4 overflow-y-auto px-4 py-6">
        <BrandHeader />
        <Card className="space-y-3 rounded-3xl p-4">
          <h2 className="text-sm font-bold">Sign In / መግቢያ</h2>
          <p className="text-xs leading-relaxed text-muted-foreground">
            Sign in to save your progress, highlights and notes, and continue on any phone.
            <span className="mt-0.5 block">
              እድገትዎን፣ ማድመቂያዎችዎን እና ማስታወሻዎችዎን ለማስቀመጥ ይግቡ።
            </span>
          </p>
          {!native && (
            <>
          <Button variant="plain" size="plain"
            type="button"
            onClick={handleGoogle}
            disabled={busy}
            className="[&_svg]:size-[18px] flex h-11 w-full items-center justify-center gap-2.5 rounded-full border border-google-border bg-google-surface px-3 text-sm leading-5 font-medium text-google-text transition hover:opacity-90 disabled:opacity-60"
          >
            <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24">
              <path
                fill="#4285F4"
                d="M23.49 12.27c0-.79-.07-1.54-.19-2.27H12v4.51h6.47c-.29 1.48-1.14 2.73-2.4 3.58v3h3.86c2.26-2.09 3.56-5.17 3.56-8.82z"
              />
              <path
                fill="#34A853"
                d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.86-3c-1.08.72-2.45 1.16-4.07 1.16-3.13 0-5.78-2.11-6.73-4.96H1.29v3.09C3.26 21.3 7.31 24 12 24z"
              />
              <path
                fill="#FBBC05"
                d="M5.27 14.29c-.25-.72-.38-1.49-.38-2.29s.14-1.57.38-2.29V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.98-3.09z"
              />
              <path
                fill="#EA4335"
                d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.98 3.09c.95-2.85 3.6-4.96 6.73-4.96z"
              />
            </svg>
            {busy ? "Opening Google…" : "Continue with Google"}
          </Button>
              <div className="text-center text-[11px] text-muted-foreground">or / ወይም</div>
            </>
          )}
          <form onSubmit={handleEmail} className="space-y-2.5">
            <label htmlFor="auth-email" className="block text-xs font-bold">Email / ኢሜይል</label>
            <input id="auth-email" type="email" autoComplete="email" value={email} onChange={(ev) => setEmail(ev.target.value)} className={inputClass} />
            <label htmlFor="auth-password" className="block text-xs font-bold">Password / የይለፍ ቃል</label>
            <input id="auth-password" type="password" autoComplete={creating ? "new-password" : "current-password"} value={password} onChange={(ev) => setPassword(ev.target.value)} className={inputClass} />
            <Button variant="plain" size="plain" type="submit" disabled={busy} className="w-full rounded-xl bg-primary py-3 text-sm font-extrabold text-primary-foreground disabled:opacity-60">
              {busy ? "…" : creating ? "Create account / አካውንት ፍጠር" : "Sign in / ግባ"}
            </Button>
            <Button variant="plain" size="plain" type="button" onClick={() => { setCreating((c) => !c); setError(null); setInfo(null); }} className="w-full text-xs font-bold text-emphasis underline">
              {creating ? "I already have an account / አካውንት አለኝ" : "New here? Create an account / አዲስ ነዎት? አካውንት ይፍጠሩ"}
            </Button>
          </form>
          {info && (
            <p role="status" className="text-xs font-semibold text-emphasis">
              {info}
            </p>
          )}
          {error && (
            <p role="alert" className="text-xs font-semibold text-danger">
              {error}
            </p>
          )}
        </Card>
        <p className="px-2 text-center text-[11px] leading-relaxed text-muted-foreground">
          Independent study aid; not an official government portal.
        </p>
      </main>
    </Frame>
  );
}
