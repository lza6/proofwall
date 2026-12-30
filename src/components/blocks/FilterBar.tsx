import type { KindCount } from "../../lib/types";
import { EMPTY_FILTER } from "../../lib/filter";
import type { FilterState, SortKey } from "../../lib/filter";
import { Button } from "../ui/Button";

export function FilterBar({
  kinds,
  state,
  onChange,
  shown,
  total,
}: {
  kinds: KindCount[];
  state: FilterState;
  onChange: (next: FilterState) => void;
  shown: number;
  total: number;
}) {
  const dirty = state.query !== "" || state.kind !== "all";
  return (
    <div className="mt-6">
      <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
        <label className="block w-full md:max-w-xs">
          <span className="sr-only">搜索断言（id / 断言文本 / 文件）</span>
          <input
            type="search"
            value={state.query}
            onChange={(e) => onChange({ ...state, query: e.target.value })}
            placeholder="搜索 id / 断言 / 文件…"
            className="h-10 w-full rounded-sm border border-paper-300 bg-paper-50 px-3 text-small text-ink transition-colors duration-[var(--dur-1)] ease-[var(--ease-out)] placeholder:text-mute/70 hover:border-paper-500 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
          />
        </label>

        <div className="flex items-center gap-3">
          <label className="flex items-center gap-2 text-small text-mute">
            排序
            <select
              value={state.sort}
              onChange={(e) =>
                onChange({ ...state, sort: e.target.value as SortKey })
              }
              className="h-10 rounded-sm border border-paper-300 bg-paper-50 px-2 text-small text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
            >
              <option value="ledger">台账顺序</option>
              <option value="rate-asc">变异杀死率 ↑</option>
              <option value="rate-desc">变异杀死率 ↓</option>
              <option value="recent">最近核对</option>
            </select>
          </label>
          <Button
            variant="ghost"
            size="sm"
            disabled={!dirty}
            onClick={() => onChange(EMPTY_FILTER)}
          >
            重置
          </Button>
        </div>
      </div>

      <div
        className="mt-3 flex flex-wrap gap-2"
        role="group"
        aria-label="按类型筛选"
      >
        <button
          type="button"
          className="chip"
          aria-pressed={state.kind === "all"}
          onClick={() => onChange({ ...state, kind: "all" })}
        >
          全部 <span className="nums opacity-70">{total}</span>
        </button>
        {kinds.map((k) => (
          <button
            key={k.key}
            type="button"
            className="chip"
            aria-pressed={state.kind === k.key}
            onClick={() => onChange({ ...state, kind: k.key })}
          >
            {k.key} <span className="nums opacity-70">{k.count}</span>
          </button>
        ))}
      </div>

      <p role="status" aria-live="polite" className="mt-3 text-small text-mute">
        {shown === total
          ? `显示全部 ${total} 条`
          : `显示 ${shown} / ${total} 条`}
      </p>
    </div>
  );
}
