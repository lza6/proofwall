import type { Totals } from "../../lib/types";

function Stat({
  label,
  value,
  note,
  tone = "ink",
}: {
  label: string;
  value: string;
  note: string;
  tone?: "ink" | "accent" | "success";
}) {
  const color =
    tone === "accent"
      ? "text-accent"
      : tone === "success"
        ? "text-success"
        : "text-ink";
  return (
    <div className="border-t border-paper-300 pt-3">
      <dt className="font-mono text-tiny tracking-[0.16em] text-mute uppercase">
        {label}
      </dt>
      <dd className={`mt-1 font-display text-title nums ${color}`}>{value}</dd>
      <dd className="mt-1 text-small text-mute">{note}</dd>
    </div>
  );
}

/**
 * 读数带：非对称分割 1fr / 2fr —— 左边一条大数（此刻成立），右边 2×2 的细账。
 */
export function Stats({ totals }: { totals: Totals }) {
  return (
    <section aria-labelledby="stats-title" className="py-16 md:py-24">
      <div className="grid grid-cols-1 items-start gap-10 lg:grid-cols-[1fr_2fr] lg:gap-16">
        <div>
          <h2
            id="stats-title"
            className="font-mono text-tiny tracking-[0.18em] text-mute uppercase"
          >
            此刻成立 · holds
          </h2>
          <p className="mt-2 font-display text-mega nums text-ink">
            {totals.holds}
          </p>
          <p className="mt-1 text-ink-soft">
            条断言 · 共 {totals.rows} 条 · 另有{" "}
            <span className="nums font-semibold">{totals.waived}</span> 条豁免
          </p>
        </div>

        <dl className="grid grid-cols-1 gap-x-10 gap-y-7 sm:grid-cols-2">
          <Stat
            label="变异杀死率"
            value={`${totals.catchRate}%`}
            note={`${totals.killed} / ${totals.ran} 粒播种缺陷被检查抓到 · ${totals.reportCount} 份报告求和`}
            tone="accent"
          />
          <Stat
            label="独立测量"
            value={`${totals.independentRate}%`}
            note={`${totals.independentKilled} / ${totals.independentRan} · 去掉 ${totals.togetherCount} 份「合并测量」的重复报告`}
          />
          <Stat
            label="先败证据 red"
            value={String(totals.red)}
            note="verify/red/*.txt —— 红过的运行才留下（工具生成）"
            tone="success"
          />
          <Stat
            label="豁免 waived"
            value={String(totals.waived)}
            note="有结论的「不去证」，理由写在断言里"
          />
        </dl>
      </div>
    </section>
  );
}
