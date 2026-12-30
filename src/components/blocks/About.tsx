import type { LedgerData } from "../../lib/types";
import { fmtDateTime } from "../../lib/format";

/** 怎么读这面墙：图例 + 数据来源。 */
export function About({ data }: { data: LedgerData }) {
  const { totals } = data;
  return (
    <section
      id="about"
      aria-labelledby="about-title"
      className="border-t border-paper-300 py-16 md:py-24"
    >
      <h2 id="about-title" className="font-display text-title text-ink">
        怎么读这面墙
      </h2>

      <div className="mt-8 grid grid-cols-1 gap-10 lg:grid-cols-[2fr_1fr] lg:gap-16">
        <dl className="space-y-5 text-small">
          <div>
            <dt className="font-mono text-tiny tracking-[0.18em] text-success uppercase">
              ● holds · {totals.holds}
            </dt>
            <dd className="mt-1 text-ink-soft">
              断言此刻成立。三件东西撑着它：一份「先失败」的红证据（verify/red/&lt;id&gt;.txt：
              工具把缺陷放进被覆盖的代码里，检查必须红）、一份变异报告（verify/mutation/&lt;id&gt;.txt：
              killed / survived / score），以及最近一次通过核对的时间戳。
            </dd>
          </div>
          <div>
            <dt className="font-mono text-tiny tracking-[0.18em] text-warning uppercase">
              ○ waived · {totals.waived}
            </dt>
            <dd className="mt-1 text-ink-soft">
              豁免：有结论的「不去证」。不设红证据、不做变异测量 ——
              理由写在断言本身。
            </dd>
          </div>
          <div>
            <dt className="font-mono text-tiny tracking-[0.18em] text-mute uppercase">
              ━ 证据线（thread）
            </dt>
            <dd className="mt-1 text-ink-soft">
              每行右边的线：线长 = 变异杀死率（0–100%）。虚线 =
              没有变异测量（豁免）。
              上面的「证据带」是同一个数的剖面图：每根柱一条断言，柱高即杀死率。
            </dd>
          </div>
        </dl>

        <div className="border-t border-paper-300 pt-4 text-small text-mute">
          <p>
            数据是只读快照：<code className="font-mono">verify/ledger.tsv</code>{" "}
            @ <span className="font-mono">{data.commit || "—"}</span>。
          </p>
          <p className="mt-2">
            生成于 {fmtDateTime(data.generatedAt)}；刷新：
            <code className="font-mono">node scripts/build-data.mjs</code>。
          </p>
          <p className="mt-2">
            口径：杀死率按 {totals.reportCount} 份报告求和（{totals.killed} /{" "}
            {totals.ran}）；独立测量去掉 {totals.togetherCount}{" "}
            份合并报告的重复（
            {totals.independentKilled} / {totals.independentRan}）。
          </p>
        </div>
      </div>
    </section>
  );
}
