import type { ReactNode } from "react";
import {
  Close,
  Content,
  Description,
  Overlay,
  Portal,
  Root,
  Title,
} from "@radix-ui/react-dialog";
import type { Row } from "../../lib/types";
import { fmtDateTime } from "../../lib/format";
import { Badge } from "../ui/Badge";
import { Button } from "../ui/Button";
import { CopyButton } from "../ui/CopyButton";
import { Seal } from "../ui/Seal";

function Step({
  n,
  title,
  children,
}: {
  n: string;
  title: string;
  children: ReactNode;
}) {
  return (
    <li className="grid grid-cols-[1.75rem_1fr] gap-3 border-t border-paper-200 pt-4">
      <span
        aria-hidden="true"
        className="font-display text-sub leading-none text-accent"
      >
        {n}
      </span>
      <div className="min-w-0">
        <h3 className="font-mono text-tiny tracking-[0.18em] text-mute uppercase">
          {title}
        </h3>
        <div className="mt-1.5 text-small text-ink-soft">{children}</div>
      </div>
    </li>
  );
}

function DetailBody({ row }: { row: Row }) {
  return (
    <>
      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0">
          <Title className="font-mono text-title font-semibold break-all text-ink">
            {row.id}
          </Title>
          <Description className="mt-2 flex flex-wrap gap-1.5">
            <Badge>{row.kind}</Badge>
            {row.level ? <Badge>{row.level}</Badge> : null}
            <Badge tone={row.status === "holds" ? "success" : "warning"}>
              {row.status}
            </Badge>
          </Description>
        </div>
        <Close asChild>
          <Button
            variant="ghost"
            size="sm"
            aria-label={`关闭 ${row.id} 的详情`}
          >
            关闭 ✕
          </Button>
        </Close>
      </div>

      <div className="mt-5 flex items-start gap-5">
        <Seal status={row.status} animated className="mt-1 shrink-0" />
        <p className="min-w-0 text-body text-ink">{row.property}</p>
      </div>

      {row.status === "holds" ? (
        <ol className="mt-7 space-y-5">
          <Step n="①" title="先败 · red">
            <p className="font-mono text-small break-all text-ink-soft">
              {row.red?.defect || "—"}
            </p>
            <p className="mt-1 font-mono text-tiny text-mute">
              digest {row.red?.digest || "—"} · exit {row.red?.exit || "—"}
            </p>
            {row.red && row.red.failing.length > 0 ? (
              <ul className="mt-2 space-y-0.5 font-mono text-tiny text-ink-soft">
                {row.red.failing.map((name) => (
                  <li key={name}>
                    <span aria-hidden="true">✖ </span>
                    {name}
                  </li>
                ))}
              </ul>
            ) : null}
          </Step>

          <Step n="②" title="变异 · mutate">
            {row.mutation ? (
              <>
                <p className="nums text-ink">
                  <strong className="font-display text-title">
                    {row.mutation.pct}%
                  </strong>{" "}
                  <span className="ml-1 text-small text-mute">
                    {row.mutation.scoreKilled} / {row.mutation.scoreRan} caught
                  </span>
                </p>
                <p className="mt-1 font-mono text-tiny text-mute">
                  killed {row.mutation.killed} · survived{" "}
                  {row.mutation.survived} · invalid {row.mutation.invalid} ·
                  planted {row.mutation.planted}
                  {row.mutation.possible != null
                    ? ` of ${row.mutation.possible}`
                    : ""}
                </p>
                {row.mutation.togetherWith ? (
                  <p className="mt-1 text-tiny text-mute">
                    与{" "}
                    <span className="font-mono">
                      {row.mutation.togetherWith}
                    </span>{" "}
                    合并测量（同命令、同覆盖）
                  </p>
                ) : null}
              </>
            ) : (
              <p className="text-mute">没有变异报告。</p>
            )}
          </Step>

          <Step n="③" title="成立 · hold">
            <p className="font-mono text-small break-all">
              {fmtDateTime(row.checkedAt)} · commit {row.commit || "—"} · ran{" "}
              {row.ranHash || "—"}
            </p>
          </Step>
        </ol>
      ) : (
        <div className="mt-7 rounded-sm border border-warning/30 bg-warning-tint p-4 text-small text-ink-soft">
          <p className="font-mono text-tiny tracking-[0.14em] text-warning uppercase">
            豁免 · waived
          </p>
          <p className="mt-1">
            不设红证据、不做变异测量 —— 理由就写在这条断言本身（见上）。
          </p>
        </div>
      )}

      <section className="mt-8">
        <h3 className="font-mono text-tiny tracking-[0.18em] text-mute uppercase">
          覆盖 covers
        </h3>
        <p className="mt-2 flex flex-wrap gap-1.5">
          {row.covers.map((c) => (
            <code
              key={c}
              className="rounded-xs border border-paper-300 bg-paper-100 px-2 py-0.5 font-mono text-tiny"
            >
              {c}
            </code>
          ))}
        </p>
      </section>

      {row.command ? (
        <section className="mt-6">
          <h3 className="font-mono text-tiny tracking-[0.18em] text-mute uppercase">
            复核命令 command
          </h3>
          <pre className="mt-2 rounded-sm border border-paper-300 bg-paper-100 p-3 font-mono text-tiny leading-relaxed break-all whitespace-pre-wrap">
            {row.command}
          </pre>
          <CopyButton text={row.command} />
        </section>
      ) : null}
    </>
  );
}

/** 抽屉：Radix Dialog（焦点圈闭、Esc 关闭、滚动锁由 Radix 处理）。 */
export function ProofDetail({
  row,
  onClose,
  onRestoreFocus,
}: {
  row: Row | null;
  onClose: () => void;
  onRestoreFocus?: () => void;
}) {
  return (
    <Root
      open={row != null}
      onOpenChange={(open) => {
        if (!open) onClose();
      }}
    >
      <Portal>
        <Overlay className="drawer-overlay" />
        <Content
          className="drawer p-6 sm:p-8"
          onCloseAutoFocus={(event) => {
            // 没有 Dialog.Trigger（114 行各是一个按钮），焦点归位自己来：回到打开它的那一行。
            event.preventDefault();
            onRestoreFocus?.();
          }}
        >
          {row ? <DetailBody row={row} /> : null}
        </Content>
      </Portal>
    </Root>
  );
}
