# 门禁清单勾选结果 — 证明墙 PROOF WALL

> 按《前端界面构建提示词 v2.0》§9 的自检清单逐项勾选。证据见括号内文件 / 命令。

## P0 · 方向与地基

- [x] 四问齐全 —— `DESIGN.md`：Purpose / Tone / Constraints / Differentiation 四节都在，且〈为什么〉表逐项给理由。
- [x] 令牌无裸色值 —— `rg -n "#[0-9a-fA-F]{3,8}|rgba?\(" src --glob '!src/styles/tokens.css'` → 0 命中（含背景渐变、遮罩都改走 `color-mix(var(--color-*))`）。
- [x] 字体非通用 —— Fraunces（自托管 woff2，变量 400–700）+ 宋体标题 + 系统 UI 正文 + 等宽；无 Inter / Roboto / Arial（`rg` 0 命中）。
- [x] 可启动 —— `npm run build` ✅（`tsc -b && vite build`）、`npm run preview` 200；Tailwind v4 `@theme` 生效（`text-display`、`bg-paper-50` 等类产出）；`font-display: swap` 无 FOIT。

## P1 · 结构与组件

- [x] 5 状态齐全 —— Loading（骨架 + shimmer，`?` 延迟路由实测 `desktop-loading.png`）、Empty（「没有命中的断言」+ 清除筛选主行动）、Error（`?state=error`，报原因 + 重试）、Success（数据就绪的台账 + `role=status` 计数）、Disabled（重置按钮；剪贴板不可用的复制按钮）；另有 `loading` 按钮态（`aria-busy`）。`verify-ui` 逐项实测。
- [x] 375px 无横滚 —— `scrollWidth 375 = clientWidth 375`；抽屉宽 375 不超屏。
- [x] 首屏可交互 —— 页头品牌链接（`#top`）/ skip link 可 Tab 可点；搜索框 + 排序 + chips 在台账区首屏可见可操作（Playwright 实测搜索 / chip / 行点击）。
- [x] 非对称分割（2 处：hero `2fr_1fr`、stats `1fr_2fr`）；章节间距 `py-16 md:py-24` = 64 / 96px + 区块内 128；破容器：证据带 112% 宽；5 档断点（sm640 / md768 / lg1024 / xl1280 / 2xl1536）。
- [x] 组件变体：`Button` variant=primary|outline|ghost、size=sm|md、state=default/hover/active/focus-visible/disabled/loading（`aria-busy`）；`Badge` tone×4；`chip` aria-pressed 两态；`Seal` 2 态 + 印章动画版本。
- [x] 焦点：全站 `:focus-visible` 2px ink outline（16.4:1）＋ offset 2px；所有交互可 Tab 到达。

## P2 · 视觉与动效

- [x] 无裸色值（同 P0）。
- [x] 动效有意图 —— `fade-up` 720ms 落纸入场 / `row-in` 480ms + 70ms 错开（只前 14 行）/ `stamp-in` 520ms 印章回弹（`--ease-stamp`）/ `bar-grow` 720ms 证据带生长；时长 140 / 480 / 720 ms 全走令牌；无 `transition: all`。
- [x] 已适配 reduce —— `@media (prefers-reduced-motion: reduce) { animation: none; transition: none }` 实测 `animationName: none`、`opacity: 1`。
- [x] 背景非纯色 —— 3 层：同色相纸面渐层（0° 偏移）+ 2 处 radial 光晕 + SVG 噪点（0.055，规范 0.03–0.06）。
- [x] 细节：数字 `tabular-nums`；`::selection` 朱砂；滚动条纸面化；占位符统一 muted；图标与文字基线对齐。

## P3 · 品质与交付

- [x] WCAG AA —— axe 4 轮（desktop / desktop+抽屉 / mobile 375 / error 态）全 0 违例；令牌对比度 18/18 PASS（`A11Y.md`）。
- [x] 性能达标 —— 首屏 JS 91.7 KB gzip < 170；LCP 0.27–0.39 s < 2.5 s；CLS 0.0000–0.0004 < 0.1；INP 近似 72–96 ms < 200 ms（Event Timing 最长交互）；字重 1 个变量文件 + swap；压测 20 并发×5s 3 轮：0 errors，p95 18.97–37.92 ms（`PERF.md`、`evidence/{perf.txt,load.json,inp.json}`）。
- [x] 一致性 —— 所有视觉值来自 `tokens.css`（颜色 / 字号 / 圆角 / 阴影 / 缓动 / 断点）；组件无野生样式（唯一裸值是 `tokens.css` 里的注释性说明）。
- [x] 反 AI ≥16 —— **18 / 20**（`AUDIT.md`：字体 5 / 配色 5 / 布局 4 / 动效 4）。
- [x] 交付物 8 项 —— 设计方向声明 `DESIGN.md`；`src/styles/tokens.css` + Tailwind v4 `@theme`（`global.css`）；组件库 `src/components/ui/*` + blocks；页面源码 `src/**`；无障碍报告 `A11Y.md`；性能报告 `PERF.md`；反 AI 审计表 `AUDIT.md`；`README.md`。
