import type { CSSProperties } from "react";
import type { Row } from "../../lib/types";
import { tapeHeight } from "../../lib/format";

/**
 * 证据带：破容器元素（左右各出血 6% → 112% 宽）。
 * 每根柱 = 一条断言；柱高 = 变异杀死率 0–100%；朱砂柱 = 豁免（没有变异测量）。
 * 纯装饰（aria-hidden）——同样的事实由下方台账承载。
 */
export function Tape({ rows }: { rows: Row[] }) {
  return (
    <div className="pb-2">
      <div className="tape" aria-hidden="true">
        <div className="tape-bars">
          {rows.map((r, i) => (
            <span
              key={r.id}
              className="tape-bar"
              data-status={r.status}
              style={
                {
                  height: tapeHeight(r.mutation?.pct),
                  "--i": i,
                } as CSSProperties
              }
            />
          ))}
        </div>
      </div>
      <p className="mt-2 font-mono text-tiny text-mute">
        每根柱 = 一条断言 · 柱高 = 变异杀死率 0–100% · 朱砂 = 豁免（一份{" "}
        {rows.length} 柱的剖面）
      </p>
    </div>
  );
}
