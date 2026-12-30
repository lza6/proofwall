/** 骨架块：脉冲微光，不是裸 spinner。尺寸由 className 给。 */
export function Skeleton({ className = "" }: { className?: string }) {
  return <span aria-hidden="true" className={`skeleton block ${className}`} />;
}

/** 数据区块的 Loading 版：一行一行的台账骨架。 */
export function WallSkeleton({ rows = 6 }: { rows?: number }) {
  return (
    <div role="status" aria-live="polite" className="mt-4">
      <span className="sr-only">正在读取验证台账…</span>
      <ul className="border-t border-paper-200">
        {Array.from({ length: rows }, (_, i) => (
          <li key={i} className="border-b border-paper-200 py-4">
            <div className="grid grid-cols-[15rem_1fr_9rem] items-center gap-6">
              <Skeleton className="h-4 w-40" />
              <Skeleton className="h-4 w-full max-w-xl" />
              <Skeleton className="h-3 w-24 justify-self-end" />
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
