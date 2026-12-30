import { Button } from "../ui/Button";
import { WallSkeleton } from "../ui/Skeleton";

/** Empty：筛选/搜索没有命中 → 文案 + 主行动（清除筛选）。 */
export function EmptyState({
  total,
  onReset,
}: {
  total: number;
  onReset: () => void;
}) {
  return (
    <div className="mt-6 border border-dashed border-paper-400 px-6 py-14 text-center">
      <p className="font-display text-title text-ink">没有命中的断言</p>
      <p className="mx-auto mt-2 max-w-md text-small text-mute">
        换个关键词，或者放宽类型筛选 —— 台账里一共 {total}{" "}
        条，不会凭空多出一条。
      </p>
      <Button className="mt-5" onClick={onReset}>
        清除搜索与筛选
      </Button>
    </div>
  );
}

/** Error：可恢复 —— 报出原因 + 重试。 */
export function ErrorState({
  message,
  onRetry,
}: {
  message: string;
  onRetry: () => void;
}) {
  return (
    <div
      role="alert"
      className="mt-6 border border-accent/40 bg-accent-tint px-6 py-10"
    >
      <h1 className="font-display text-title text-accent-deep">台账没读出来</h1>
      <p className="mt-2 text-small break-all text-ink-soft">
        数据文件 ledger.json 没能加载：{message}
      </p>
      <p className="mt-1 text-small text-mute">
        确认 public/data/ledger.json 存在（node scripts/build-data.mjs
        可重新生成），然后重试。
      </p>
      <Button variant="primary" className="mt-5" onClick={onRetry}>
        重试
      </Button>
    </div>
  );
}

/** Loading：骨架 + 脉冲，不是裸 spinner。 */
export function LoadingPage() {
  return (
    <div className="pt-16 md:pt-24">
      <span className="skeleton block h-4 w-64" aria-hidden="true" />
      <span
        className="skeleton mt-6 block h-24 w-96 max-w-full"
        aria-hidden="true"
      />
      <span
        className="skeleton mt-6 block h-5 w-full max-w-xl"
        aria-hidden="true"
      />
      <WallSkeleton rows={6} />
    </div>
  );
}
