import { useEffect, useRef, useState } from "react";
import { Button } from "./Button";

/** 复制命令：成功 1.6s 后回到原位；剪贴板不可用时是 Disabled 态（不是藏起来）。 */
export function CopyButton({ text }: { text: string }) {
  const [copied, setCopied] = useState(false);
  const timer = useRef<number | null>(null);
  const canCopy = typeof navigator !== "undefined" && !!navigator.clipboard;

  useEffect(
    () => () => {
      if (timer.current) window.clearTimeout(timer.current);
    },
    [],
  );

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      if (timer.current) window.clearTimeout(timer.current);
      timer.current = window.setTimeout(() => setCopied(false), 1600);
    } catch {
      setCopied(false);
    }
  };

  return (
    <>
      <Button
        size="sm"
        variant="outline"
        className="mt-2"
        onClick={() => void copy()}
        disabled={!canCopy}
        title={canCopy ? undefined : "此环境不支持剪贴板"}
      >
        {copied ? "已复制 ✓" : "复制命令"}
      </Button>
      <span role="status" className="sr-only">
        {copied ? "命令已复制到剪贴板" : ""}
      </span>
    </>
  );
}
