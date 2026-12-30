import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { LedgerData, Row } from "./lib/types";
import { Hero } from "./components/blocks/Hero";
import { Tape } from "./components/blocks/Tape";
import { Stats } from "./components/blocks/Stats";
import { EMPTY_FILTER } from "./lib/filter";
import type { FilterState } from "./lib/filter";
import { FilterBar } from "./components/blocks/FilterBar";
import { ProofList } from "./components/blocks/ProofList";
import { ProofDetail } from "./components/blocks/ProofDetail";
import { About } from "./components/blocks/About";
import {
  EmptyState,
  ErrorState,
  LoadingPage,
} from "./components/blocks/States";

type Load =
  | { status: "loading" }
  | { status: "error"; message: string }
  | { status: "ready"; data: LedgerData };

/** 演示钩子：?state=error 让数据加载失败一次，重试即恢复（用来验 Error 态与恢复路径）。 */
const initialForceError = () =>
  typeof window !== "undefined" &&
  new URLSearchParams(window.location.search).get("state") === "error";

function App() {
  const [load, setLoad] = useState<Load>({ status: "loading" });
  const [filter, setFilter] = useState<FilterState>(EMPTY_FILTER);
  const [selected, setSelected] = useState<Row | null>(null);
  const lastFocus = useRef<HTMLElement | null>(null);
  const openRow = (row: Row) => {
    lastFocus.current =
      document.activeElement instanceof HTMLElement
        ? document.activeElement
        : null;
    setSelected(row);
  };

  const loadData = useCallback(async (broken: boolean) => {
    setLoad({ status: "loading" });
    try {
      const base = import.meta.env.BASE_URL;
      const res = await fetch(
        `${base}data/${broken ? "ledger.missing.json" : "ledger.json"}`,
        {
          cache: "no-store",
        },
      );
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = (await res.json()) as LedgerData;
      if (
        !data ||
        !Array.isArray(data.rows) ||
        !Array.isArray(data.kinds) ||
        !data.totals ||
        data.rows.some((r) => !Array.isArray(r.covers))
      ) {
        throw new Error("ledger.json 形状不对");
      }
      setLoad({ status: "ready", data });
    } catch (err) {
      setLoad({
        status: "error",
        message: err instanceof Error ? err.message : String(err),
      });
    }
  }, []);

  useEffect(() => {
    void loadData(initialForceError());
  }, [loadData]);

  // 骨架延迟 250ms 才出现：本地数据毫秒级到达时不出骨架，避免 loading→ready 的整页布局位移（CLS）。
  const [slow, setSlow] = useState(false);
  useEffect(() => {
    if (load.status !== "loading") {
      setSlow(false);
      return;
    }
    const t = window.setTimeout(() => setSlow(true), 250);
    return () => window.clearTimeout(t);
  }, [load.status]);

  const data = load.status === "ready" ? load.data : null;

  const rows = useMemo(() => {
    if (!data) return [];
    const q = filter.query.trim().toLowerCase();
    let out = data.rows.filter((r) => {
      if (filter.kind !== "all" && r.kind !== filter.kind) return false;
      if (!q) return true;
      return (
        r.id.toLowerCase().includes(q) ||
        r.property.toLowerCase().includes(q) ||
        r.covers.some((c) => c.toLowerCase().includes(q))
      );
    });
    // 无 mutation 的（waived）行没有 pct：升序排到末位（+∞），降序也排到末位（−∞）
    if (filter.sort === "rate-asc")
      out = [...out].sort(
        (a, b) =>
          (a.mutation?.pct ?? Number.POSITIVE_INFINITY) -
          (b.mutation?.pct ?? Number.POSITIVE_INFINITY),
      );
    if (filter.sort === "rate-desc")
      out = [...out].sort(
        (a, b) =>
          (b.mutation?.pct ?? Number.NEGATIVE_INFINITY) -
          (a.mutation?.pct ?? Number.NEGATIVE_INFINITY),
      );
    if (filter.sort === "recent") {
      out = [...out].sort((a, b) => b.checkedAt.localeCompare(a.checkedAt));
    }
    return out;
  }, [data, filter]);

  return (
    <div id="top" className="min-h-dvh">
      <a className="skip-link text-small text-ink" href="#main-content">
        跳到主内容
      </a>

      <header className="site-header">
        <div className="mx-auto flex h-14 w-full max-w-[var(--wrap)] items-center justify-between gap-4 px-6">
          <a
            href="#top"
            className="font-display text-lg font-semibold whitespace-nowrap text-ink no-underline"
          >
            证明墙{" "}
            <span className="ml-1 hidden font-mono text-tiny tracking-[0.18em] text-mute uppercase sm:inline">
              Proof Wall
            </span>
          </a>
          <span className="hidden truncate font-mono text-tiny tracking-[0.14em] text-mute uppercase sm:inline">
            100x-engineer-skill
          </span>
        </div>
      </header>

      <main
        id="main-content"
        className="mx-auto w-full max-w-[var(--wrap)] px-6 pb-24"
      >
        {load.status === "loading" && slow ? <LoadingPage /> : null}

        {load.status === "error" ? (
          <ErrorState
            message={load.message}
            onRetry={() => void loadData(false)}
          />
        ) : null}

        {data ? (
          <>
            <Hero data={data} />
            <Tape rows={data.rows} />
            <Stats totals={data.totals} />

            <section
              id="wall"
              aria-labelledby="wall-title"
              className="pt-16 pb-16 md:pt-24 md:pb-24"
            >
              <h2 id="wall-title" className="font-display text-title text-ink">
                台账
              </h2>
              <FilterBar
                kinds={data.kinds}
                state={filter}
                onChange={setFilter}
                shown={rows.length}
                total={data.rows.length}
              />
              {rows.length > 0 ? (
                <ProofList rows={rows} onOpen={openRow} />
              ) : (
                <EmptyState
                  total={data.rows.length}
                  onReset={() => setFilter(EMPTY_FILTER)}
                />
              )}
            </section>

            <About data={data} />
          </>
        ) : null}
      </main>

      {data ? (
        <footer className="border-t border-paper-300">
          <div className="mx-auto w-full max-w-[var(--wrap)] px-6 py-8 text-small text-mute">
            <p>证明墙 · PROOF WALL —— 只读快照；数据源 {data.source}。</p>
            <p className="mt-1 font-mono text-tiny">
              刷新：node scripts/build-data.mjs → npm run build
            </p>
          </div>
        </footer>
      ) : null}

      <ProofDetail
        row={selected}
        onClose={() => setSelected(null)}
        onRestoreFocus={() => lastFocus.current?.focus()}
      />
    </div>
  );
}

export default App;
