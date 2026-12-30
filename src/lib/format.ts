// 展示层的纯函数：日期 / 百分比 / 哈希。没有副作用。

export const fmtDay = (iso: string): string => (iso ? iso.slice(0, 10) : "—");

export const fmtDateTime = (iso: string): string =>
  iso ? `${iso.slice(0, 10)} ${iso.slice(11, 16)} UTC` : "—";

export const fmtHash = (h: string): string => (h ? h.slice(0, 12) : "—");

export const fmtPct = (v: number | null | undefined): string =>
  v == null ? "—" : `${v.toFixed(1)}%`;

/** 证据线的宽度：把变异杀死率（0–100）换成 thread 里的百分比宽度。 */
export const threadWidth = (pct: number | null | undefined): string =>
  pct == null ? "0%" : `${Math.max(pct, 1.5)}%`;

/** 证据带的柱高：0–100% → 4–44px。 */
export const tapeHeight = (pct: number | null | undefined): string =>
  pct == null ? "4px" : `${Math.max(4, Math.round(pct * 0.44))}px`;
