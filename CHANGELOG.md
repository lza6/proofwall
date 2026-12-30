# Changelog

本文件记录证明墙 PROOF WALL 的版本变更。格式参照 Keep a Changelog，版本语义化。

## v1.0.0 — 2026-12-30

首个版本：**证明墙 PROOF WALL** —— 100x-engineer-skill 验证台账的只读看板（Vite 8 + React 19 +
TypeScript + Tailwind v4 + Radix Dialog）。构建按《前端界面构建提示词 v2.0》四阶段门禁 P0→P3；
随后按《主控代理编排提示词》闭环（独立审查 → 修复 → 压测 / INP → 建仓 / Pages → tag / release）。

### Added

- **数据管道** `scripts/build-data.mjs`：`verify/ledger.tsv`（114 行）+ `verify/red/*.txt`（110）+
  `verify/mutation/*.txt`（111）→ `public/data/ledger.json`（170.8 KB）。解析三种 planted 写法、
  带超时注记的 killed、FAIL-only 的 red 证据；pct 由 `scoreKilled / scoreRan` 计算。
- **页面**：证据带（112% 破容器，柱高 = 变异杀死率）、读数带（110 holds · 44.9% · 50.1%）、
  台账（搜索 / kind 筛选 / 排序 / 证据线）、详情抽屉（三段证明链 ① 先败 red → ② 变异 mutate →
  ③ 成立 hold + 覆盖 + 复核命令可复制）、About、footer。
- **设计系统**：`src/styles/tokens.css`（Tailwind v4 `@theme`；暖纸 → 墨 50–950 + 朱砂点缀 +
  铜绿/赭石语义；Fraunces 变量字体 + 宋体标题；`clamp()` 字号阶梯；ease/时长/断点）。
- **状态矩阵**：loading（延迟 250ms 才出的骨架）、empty（清筛选主行动）、error（重试，含真实失败）、
  success、disabled（按钮）；`?state=error` 演示钩子。
- **验收脚本**：`verify-ui.mjs`（Playwright 43 项：数据断言 / 交互 / 键盘焦点 / 排序 / 复制 /
  空态 / 错误态 + 真实失败重试 / 375px / axe ×4 / reduced-motion）、`check-contrast.mjs`（18 对）、
  `measure-perf.mjs`、`verify-load.mjs`（20 并发 × 5 s）、`measure-inp.mjs`（Event Timing）。
- **文档**：`DESIGN.md`（设计方向声明）、`A11Y.md`、`PERF.md`、`AUDIT.md`（反 AI 审计 18/20）、
  `GATES.md`（门禁勾选）、`README.md`、`workflow_status.md`、`policy.md`、`test_ledger.md`、
  `REPORT.md`、`evidence/`。

### Fixed（独立审查 Round 1 → Request Changes 的修复）

- score 正则贪婪吃行尾百分比 → 3 条带超时注记的报告 pct 错位 → 改为由 N/M 计算（98.2 / 95.5 / 48.8）。
- 真实失败后「重试」不重新请求 → 重构为 mount 时 `loadData(initialForceError())`、`onRetry → loadData(false)`。
- planted 47 条为 null、killed 3 条为 null、55 份 FAIL-only red 的 failing 为空 → 解析补齐。
- `--i` 把第 15 行及之后钉在 `animation-delay: 980ms` → 改 `i < 14 ? i : 0`。
- 排序：waived（无 mutation）的 NaN 比较让它们夹在中间 → asc/desc 都排末位。
- 键盘 / 焦点可见性宣称未实测 → 实现 `onCloseAutoFocus` 焦点归位，`verify-ui` 加实测。
- 文档数字（截图数 / ledger 大小 / evidence 文件名 / lint 数）与实测对齐。
- 生产构建打包了 dev 版 React（本机 shell `NODE_ENV=development`）→ `vite.config.ts` build 时钉
  `production`：JS 153.3 → 91.7 KB gzip，fetch 2 → 1，StrictMode 双跑 effect 消失。

### Verification

| 检查 | 结果 |
|---|---|
| `npm run build` | exit 0（JS 91.7 KB gz · CSS 7.2 KB gz · Fraunces 65.8 KB） |
| `npm run verify:ui` | 43/43 PASS（axe 4 轮 0 violations） |
| `npm run verify:contrast` | 18/18 PASS |
| `npm run verify:perf` | LCP 0.27–0.39 s · CLS 0.0000–0.0004 |
| `npm run verify:load` | 20 并发 × 5 s，3 轮 → 0 errors 全过；p95 18.97–37.92 ms（QPS 1054–1846） |
| `npm run verify:inp` | 最长交互 72–96 ms |
| `npm run lint` | 0 errors / 2 warnings |
| 独立审查 | Round 1 Request Changes → 修复 → Round 2 Approve（`evidence/REVIEW.md`） |
