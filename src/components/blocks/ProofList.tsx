import type { CSSProperties } from "react";
import type { Row } from "../../lib/types";
import { threadWidth } from "../../lib/format";
import { Badge } from "../ui/Badge";

/**
 * 台账：一行一条断言。整行是一个按钮（a11y：可 Tab 到达，回车/空格打开抽屉）。
 * 第三列是「证据线」——线长 = 变异杀死率。
 */
export function ProofList({
  rows,
  onOpen,
}: {
  rows: Row[];
  onOpen: (r: Row) => void;
}) {
  return (
    <ol className="mt-2 border-t border-paper-300">
      {rows.map((r, i) => (
        <li key={r.id}>
          <button
            type="button"
            className="proof-row row-anim"
            style={{ "--i": i < 14 ? i : 0 } as CSSProperties}
            onClick={() => onOpen(r)}
            aria-haspopup="dialog"
          >
            <span className="min-w-0" style={{ gridArea: "id" }}>
              <span className="block font-mono text-small font-semibold break-words text-ink">
                {r.id}
              </span>
              <span className="mt-1.5 flex flex-wrap gap-1">
                <Badge>{r.kind}</Badge>
                {r.level ? <Badge>{r.level}</Badge> : null}
              </span>
            </span>

            <span className="min-w-0" style={{ gridArea: "prop" }}>
              <span className="line-clamp-2 block text-body text-ink">
                {r.property}
              </span>
              <span className="mt-1 block truncate font-mono text-tiny text-mute">
                {r.covers.join(" · ")}
              </span>
            </span>

            <span
              className="flex flex-col items-end justify-center gap-1.5"
              style={{ gridArea: "status" }}
            >
              <span className="flex items-center gap-2">
                <span
                  className="thread"
                  data-empty={r.mutation ? "false" : "true"}
                  aria-hidden="true"
                >
                  {r.mutation ? (
                    <i style={{ width: threadWidth(r.mutation.pct) }} />
                  ) : null}
                </span>
                <span className="nums w-12 text-right font-mono text-tiny text-ink-soft">
                  {r.mutation ? `${r.mutation.pct}%` : "—"}
                </span>
              </span>
              <span
                className={`font-mono text-tiny tracking-[0.12em] uppercase ${
                  r.status === "holds" ? "text-success" : "text-warning"
                }`}
              >
                <span aria-hidden="true">
                  {r.status === "holds" ? "● " : "○ "}
                </span>
                {r.status === "holds" ? "HOLD" : "WAIVED"}
              </span>
            </span>
          </button>
        </li>
      ))}
    </ol>
  );
}
