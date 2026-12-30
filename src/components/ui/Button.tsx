import type { ButtonHTMLAttributes } from "react";

type Variant = "primary" | "outline" | "ghost";
type Size = "sm" | "md";

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant;
  size?: Size;
  /** 加载中：aria-busy + 禁用；按钮文案保持不变（不出现裸 spinner）。 */
  loading?: boolean;
}

const base = [
  "inline-flex items-center justify-center gap-2 rounded-sm border font-medium",
  "transition-[background-color,border-color,color] duration-[var(--dur-1)] ease-[var(--ease-out)]",
  "active:translate-y-px focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink",
  // Disabled：不靠 opacity 压灰（会掉到 3:1 以下），改用纸面化的实色 —— mute on paper-100 = 6.25:1
  "disabled:cursor-not-allowed disabled:pointer-events-none disabled:border-paper-300 disabled:bg-paper-100 disabled:text-mute",
].join(" ");

const variants: Record<Variant, string> = {
  primary:
    "border-accent bg-accent text-paper-50 hover:border-accent-deep hover:bg-accent-deep",
  outline:
    "border-paper-400 bg-transparent text-ink hover:border-ink hover:bg-paper-100",
  ghost: "border-transparent text-mute hover:bg-paper-100 hover:text-ink",
};

const sizes: Record<Size, string> = {
  sm: "h-8 px-3 text-small",
  md: "h-10 px-4 text-small",
};

export function Button({
  variant = "outline",
  size = "md",
  loading = false,
  disabled,
  className = "",
  children,
  ...rest
}: ButtonProps) {
  return (
    <button
      type="button"
      className={`${base} ${variants[variant]} ${sizes[size]} ${className}`}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      {...rest}
    >
      {children}
    </button>
  );
}
