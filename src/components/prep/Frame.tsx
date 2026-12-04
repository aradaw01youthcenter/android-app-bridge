import type { ReactNode } from "react";
import { cn } from "@/lib/utils";
import type { Theme } from "./types";

/** Full screen on phones; a centred phone-sized column on larger screens. */
export function Frame({ theme = "light", children }: { theme?: Theme; children: ReactNode }) {
  return (
    <div className="flex min-h-dvh items-center justify-center">
      <div
        className={cn(
          "relative flex h-dvh w-full max-w-[480px] flex-col overflow-hidden bg-background text-foreground transition-colors sm:h-[min(880px,calc(100dvh-2rem))] sm:max-w-[420px] sm:rounded-[38px] sm:shadow-2xl",
          theme === "sepia" && "theme-sepia",
          theme === "dark" && "dark",
        )}
      >
        {children}
      </div>
    </div>
  );
}

export function BrandHeader() {
  return (
    <div className="bg-brand-gradient relative overflow-hidden rounded-3xl p-5 text-brand-foreground shadow-lg">
      <div className="absolute -top-6 -right-6 h-28 w-28 rounded-full bg-gold/15" />
      <div className="mb-3 flex items-center gap-3">
        <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-gold text-sm font-extrabold text-gold-foreground shadow">
          ብቃት
        </div>
        <div className="min-w-0">
          <div className="text-[11px] font-bold tracking-wider text-gold uppercase">
            FDRE Civil Service • Meskerem 2017
          </div>
          <h1 className="text-lg leading-tight font-extrabold">EthioCivil Prep</h1>
          <div className="text-xs font-medium opacity-90">የባህርያዊ ብቃት ማዕቀፍ ጥናት እና ፈተና</div>
        </div>
      </div>
      <p className="text-xs leading-relaxed opacity-90">
        Structured study reader, unit quizzes you must pass with more than 70%, and mock exams by job
        tier across the behavioral competency framework.
      </p>
    </div>
  );
}

export function Splash({ message = "Loading… / በመጫን ላይ…" }: { message?: string }) {
  return (
    <Frame>
      <div className="flex flex-1 flex-col justify-center gap-4 px-4">
        <BrandHeader />
        <p className="text-center text-xs font-semibold text-muted-foreground">{message}</p>
      </div>
    </Frame>
  );
}
