import type { ReactNode } from "react";

type Tone = "neutral" | "accent" | "success" | "warning";

const tones: Record<Tone, string> = {
  neutral: "border-paper-300 bg-paper-100 text-ink-soft",
  accent: "border-accent/35 bg-accent-tint text-accent-deep",
  success: "border-success/30 bg-success-tint text-success",
  warning: "border-warning/30 bg-warning-tint text-warning",
};

export function Badge({
  tone = "neutral",
  children,
  className = "",
}: {
  tone?: Tone;
  children: ReactNode;
  className?: string;
}) {
  return (
    <span
      className={`inline-flex h-6 items-center gap-1.5 rounded-xs border px-2 font-mono text-tiny uppercase ${tones[tone]} ${className}`}
    >
      {children}
    </span>
  );
}
