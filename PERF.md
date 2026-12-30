# 性能报告 — 证明墙 PROOF WALL

> 复跑：`npm run build && npm run preview -- --port 4173` 之后 `node scripts/measure-perf.mjs`
> （体积由 `zlib.gzipSync` 实测；LCP/CLS 由 Chromium（Playwright）PerformanceObserver 实测，localhost、无节流）
> 压测：`node scripts/verify-load.mjs`（`evidence/load.json`）· INP：`node scripts/measure-inp.mjs`（`evidence/inp.json`）

## 预算与结果

| 指标 | 预算 | 实测 | 判定 |
|---|---:|---:|---|
| 首屏 JS（gzip） | < 170 KB | **91.7 KB**（raw 291.0 KB，单 chunk） | PASS |
| 首屏 CSS（gzip） | — | 7.2 KB（raw 28.6 KB） | — |
| 字体 | 子集化 + swap，≤2 字重 | 1 个变量文件 65.8 KB（latin 子集，400–700，`display: swap`） | PASS |
| LCP | < 2.5 s | **0.27 – 0.39 s**（本机 headless，无节流） | PASS |
| CLS | < 0.1 | **0.0000 – 0.0004** | PASS |
| INP（近似：最长交互时长，Event Timing） | < 200 ms | **72 – 96 ms**（点击开抽屉那一下；其余交互 < 16 ms 不上报） | PASS |
| TTFB / DCL / load | — | 3–130 ms / 46–170 ms / 46–170 ms | — |
| 压测（20 并发 × 5 s，本地 preview） | errors=0，p95 ≤ 100 ms | **3 轮：0 errors 全过；p95 18.97 / 37.92 / 20.48 ms；QPS 1846 / 1054 / 1732** | PASS |

首屏请求 5–6 个：HTML、CSS、JS、`data/ledger.json`（170.8 KB raw，`cache: no-store`）、字体、favicon。
画面无图片；背景噪点是 CSS 内联 SVG data URI，不产生请求。

## 做了什么

- **生产版 React**：`vite.config.ts` 在 `command === 'build'` 时先把 `process.env.NODE_ENV` 钉成
  `production` —— 本机 shell 的 `NODE_ENV=development` 否则会让 vite build 打包 dev 版 React
  （jsxDEV + StrictMode 双跑 effect + 约 2× 体积）。修正后 JS 153.3 → **91.7 KB gz**，fetch 次数 2 → 1。
- **JS 只有一 chunk**：React 19 + `react-dom`、`@radix-ui/react-dialog`（含依赖）、本应用代码。
  没有为拆包而拆包（单页看板没有二级路由）。
- **字体**：Fraunces 只下 latin 子集（`unicode-range` 限定 U+0000-00FF …），
  中文完全走系统字体 —— 不下载任何 CJK webfont。
- **CLS ≈ 0**：骨架延迟 250 ms 才出现（数据毫秒级到达时不出骨架），
  且 `footer` 只在数据就绪后渲染 —— 「插入内容、不推移既有元素」。
- **入场动效全走 `transform` / `opacity`**（`fade-up`、`row-in`、`stamp-in`），不触发布局；
  且只有前 14 行错开（15+ 行 `animation-delay: 0s`，不排队）。

## 压测（本地 preview，非线上）

`node scripts/verify-load.mjs`：20 并发 keep-alive 连接、5 秒、循环打 `/`、`/data/ledger.json`、JS、CSS。

| 轮 | total | errors | QPS | p50 | p95 | p99 | max |
|---:|---:|---:|---:|---:|---:|---:|---:|
| 1 | 9232 | 0 | 1846 | 10.12 ms | 18.97 ms | 23.47 ms | 35.28 ms |
| 2 | — | 0 | 1054 | — | 37.92 ms | — | — |
| 3 | 8658 | 0 | 1732 | — | 20.48 ms | 29.56 ms | — |

（同机同 dist 的三轮，QPS/p95 随机器负载波动；`evidence/load.json` 存最近一轮（轮 3）。门禁固定 errors=0 且 p95 ≤ 100 ms，三轮全过。「—」= 该轮未记录到字段。）

## INP 近似实测

Chrome Event Timing（`durationThreshold 16`，`interactionId > 0`）在交互序列「输入搜索 → chip 筛选 →
chip 复原 → 开抽屉 → Esc 关」中记录交互条目。最近一轮（`evidence/inp.json`）：22 条条目（≥16 ms），
最长 **72 ms** —— 开抽屉那一下的 pointerdown/pointerup/click；其余交互（输入、chip、Esc）32–48 ms 或 < 16 ms 不上报。
另一轮最长 96 ms。两轮均 < 200 ms 预算。

## 限制

- LCP/CLS/INP 是本机 localhost headless 的数，不是线上 / 移动网络的数；无 field 数据。
- INP 是 Event Timing 近似（最长交互时长），不是正式 INP（高百分位 + 输入延迟细分）。
- 未做 Lighthouse CLI 审计（无 lighthouse 依赖）；对比度和 axe 由 `verify:ui` / `verify:contrast` 覆盖。
