import type { LedgerData } from "../../lib/types";
import { fmtDay } from "../../lib/format";

export function Hero({ data }: { data: LedgerData }) {
  const { totals } = data;
  return (
    <section
      aria-labelledby="hero-title"
      className="pt-14 pb-10 md:pt-24 md:pb-16"
    >
      <div className="grid grid-cols-1 items-end gap-10 lg:grid-cols-[2fr_1fr] lg:gap-16">
        <div className="min-w-0">
          <p className="reveal font-mono text-tiny tracking-[0.18em] text-mute uppercase">
            100x-engineer-skill · verify/ledger.tsv
          </p>
          <h1
            id="hero-title"
            className="reveal reveal-1 mt-5 font-display text-display text-ink"
          >
            证明墙
          </h1>
          <p className="reveal reveal-2 mt-3 font-display text-sub text-mute italic">
            Proof Wall
          </p>
          <p className="reveal reveal-2 mt-6 max-w-xl text-sub text-ink-soft">
            {totals.rows} 条断言，{totals.holds}{" "}
            条此刻成立。每一条都压着一份「先失败」的红证据：
            把缺陷放进去，它必须红 —— 红过，才算数。
          </p>
        </div>

        <dl className="reveal reveal-3 min-w-0 text-small">
          <div className="flex items-baseline justify-between gap-4 border-b border-paper-300 py-2">
            <dt className="text-mute">台账</dt>
            <dd className="font-mono">verify/ledger.tsv</dd>
          </div>
          <div className="flex items-baseline justify-between gap-4 border-b border-paper-300 py-2">
            <dt className="text-mute">快照</dt>
            <dd className="font-mono">{data.commit || "—"}</dd>
          </div>
          <div className="flex items-baseline justify-between gap-4 py-2">
            <dt className="text-mute">生成</dt>
            <dd className="font-mono nums">{fmtDay(data.generatedAt)}</dd>
          </div>
        </dl>
      </div>
    </section>
  );
}
