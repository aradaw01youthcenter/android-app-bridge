import { Button } from "@/components/ui/button";
import { useState } from "react";
import { lovable } from "@/integrations/lovable";
import { BrandHeader, Frame } from "./Frame";
import { Card } from "./ui";

export function SignIn() {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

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
