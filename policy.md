# policy.md — 证明墙 PROOF WALL 执行政策（数值化，2026-12-30）

## 质量门禁（写死数值，不允许「适当/尽量」）

| 项 | 门槛 | 实测（最近一轮） |
|---|---|---|
| 构建 | `npm run build` exit 0 | exit 0 ✅ |
| UI 验收（`verify:ui`） | 43/43 pass | 43/43 ✅ |
| axe（wcag2a/2aa/21a/21aa/22aa/best-practice） | 0 violations | 0 ✅ |
| 令牌对比度 | 18/18 pairs pass（AA 4.5:1；非文字 3:1） | 18/18 ✅ |
| 首屏 JS（gzip） | < 170 KB | 91.7 KB ✅（生产版 React） |
| LCP | < 2.5 s | 0.27–0.39 s ✅ |
| CLS | < 0.1 | 0.0000–0.0004 ✅ |
| INP（近似：Event Timing 最长交互） | < 200 ms | 72–96 ms ✅ |
| 压测（本地 preview，20 并发 × 5 s） | errors = 0，p95 ≤ 100 ms | 3 轮 0 errors，p95 18.97–37.92 ms ✅（evidence/load.json） |
| Lint（oxlint） | 0 errors / ≤2 warnings | 0 err / 2 warn ✅ |
| 覆盖率 | 单元+集成+E2E 最低 80%（本项目无单测器：以 verify-ui 43 项 + 对比度 18 对 + 数据一致性断言替代，记账） | — |
| 付费 API 真实调用 | 0 次（本项目无外部付费 API） | 0 ✅ |

## 分级

- **L1**：局部、可逆、低风险 → 直接改 + 定向验证。
- **L2**：多文件、有下游影响 → 分单元、留变更前后证据。
- **L3**：公共接口 / 不可逆 / 外部发布 → 需授权 + 回滚方案（本轮用户已授权推送/发布/部署）。

## 审查门禁

- 独立 reviewer（只读子代理）→ 必须 **Approve** 才能 Done；最多 3 轮；未关闭 P1 不得判过。
- 审查对象是成品与实测数字，不是意图。

## 证据门禁

- 「通过」只认实际运行的命令与输出，落 `evidence/`；
- 未运行的写「未测」；不得伪造退出码 / 输出 / 覆盖率。

## 版本控制与发布

- 默认不推送不发布；**本轮用户已授权**：push `main`（禁 force push）、tag `v1.0.0`、GitHub release、GitHub Pages 部署。
- 回滚：`git revert <sha>`（源码级）；Pages 可重新部署任意 commit；静态站无状态。

## 数据口径

- 主口径：111 份 mutation 报告求和 → 1446 / 3223 = 44.9%（含 1 份孤儿 `readme-locales`）。
- 独立测量：去掉 12 份 `measured together` 重复 → 1434 / 2863 = 50.1%。
- 未逐条 triage 的 survivor 不属于本项目范围（见 100x-engineer-skill 的 `evidence/P2-2-survivors.json`）。
