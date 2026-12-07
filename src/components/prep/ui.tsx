import { Button } from "@/components/ui/button";
import type { ComponentProps, ReactNode } from "react";
import { cn } from "@/lib/utils";
import type { HighlightColor, Language } from "./types";

/** Shows English, Amharic, or both stacked, following the chosen language. */
export function Bi({ lang, en, am }: { lang: Language; en: string; am: string }) {
  if (lang === "en") return <>{en}</>;
  if (lang === "am") return <>{am}</>;
  return (
    <>
      {en}
      <span className="mt-0.5 block text-[0.92em] opacity-85">{am}</span>
    </>
  );
}

export function biInline(lang: Language, en: string, am: string): string {
  if (lang === "en") return en;
  if (lang === "am") return am;
  return `${en} / ${am}`;
}

export function Card({ className, ...props }: ComponentProps<"div">) {
  return <div className={cn("rounded-2xl border border-border bg-card", className)} {...props} />;
}

export function Choice({
  active,
  className,
  ...props
}: ComponentProps<typeof Button> & { active: boolean }) {
  return (
    <Button variant="plain" size="plain"
      type="button"
      aria-pressed={active}
      className={cn(
        "rounded-xl border text-xs font-bold transition",
        active
          ? "border-primary bg-primary text-primary-foreground"
          : "border-border bg-muted hover:border-primary",
        className,
      )}
      {...props}
    />
  );
}

export function Sheet({
  label,
  onClose,
  children,
}: {
  label: string;
  onClose: () => void;
  children: ReactNode;
}) {
  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={label}
      className="absolute inset-0 z-40 flex items-end justify-center bg-overlay sm:items-center sm:p-4"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="scroll-thin max-h-[88%] w-full max-w-[410px] overflow-y-auto rounded-t-3xl border border-border bg-card p-5 shadow-2xl sm:rounded-3xl">
        {children}
      </div>
    </div>
  );
}

export const HIGHLIGHT_COLORS: HighlightColor[] = ["yellow", "green", "blue", "pink"];

export const HIGHLIGHT_TEXT: Record<HighlightColor, string> = {
  yellow: "rounded bg-hl-yellow/40 px-[3px] py-px",
  green: "rounded bg-hl-green/40 px-[3px] py-px",
  blue: "rounded bg-hl-blue/40 px-[3px] py-px",
  pink: "rounded bg-hl-pink/40 px-[3px] py-px",
};

export const HIGHLIGHT_SWATCH: Record<HighlightColor, string> = {
  yellow: "bg-hl-yellow",
  green: "bg-hl-green",
  blue: "bg-hl-blue",
  pink: "bg-hl-pink",
};

export const inputClass =
  "w-full rounded-xl border border-border bg-card px-3 py-2 text-sm outline-hidden focus:border-primary";
