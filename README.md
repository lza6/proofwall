# 证明墙 PROOF WALL

**100x-engineer-skill 验证台账的只读看板。** 一屏看完：114 条断言哪些此刻成立（110）、哪些豁免（4），
每条压着哪份「先失败」的红证据、变异杀死率多少、上次核对是什么时候。

数据来自仓库的 `verify/`：`ledger.tsv`（114 行）+ `verify/red/*.txt`（110 份）+ `verify/mutation/*.txt`（111 份）。
这是**快照**，不是实时连接；重跑 `npm run data` 重新生成。

## 快跑

```bash
npm install
npm run data        # 从 100x 仓库的 verify/ 生成 public/data/ledger.json（可用 --repo <path> / PROOFWALL_REPO）
npm run build       # tsc -b && vite build
npm run preview     # http://localhost:4173/
```

验收（先 build + preview）：

```bash
npm run verify:ui        # Playwright：43 项（数据断言 / 搜索 / 筛选 / 排序 / 抽屉 / 复制 / 键盘焦点 / 空态 / 错误态+真实失败重试 / 375px / axe ×4 / reduced-motion）
npm run verify:contrast  # 令牌对比度 18 对（读 tokens.css 算）
npm run verify:perf      # 构建体积 gzip + LCP / CLS（Chromium PerformanceObserver）
npm run verify:load      # 本地压测：20 并发 × 5s（errors=0，p95 ≤ 100ms 门禁）
npm run verify:inp       # INP 近似实测（Event Timing，交互时长）
npm run lint             # oxlint
```

`evidence/` 存着最近一轮的输出：`verify-ui.json`、`contrast.md`、`perf.txt`、`load.json`、`inp.json`、11 张截图（desktop / mobile / 抽屉 / 空态 / 错误 / loading / reduced-motion）。

## 页面上有什么

- **证据带（112% 宽，破容器）**：每根柱一条断言，柱高 = 变异杀死率，朱砂柱 = 豁免。
- **读数带**：110 holds · 44.9% 杀死率（1446 / 3223）· 50.1% 独立测量（1434 / 2863）· 110 红证据 · 4 豁免。
- **台账**：搜索 / 按 kind 筛选（precondition · state · transition · postcondition · invariant · liveness · waived）/
  排序；每行右侧是「证据线」（线长 = 变异杀死率，虚线 = 豁免）。
- **详情抽屉**（点任意一行）：三段证明链 ① 先败 red（defect / digest / failing tests）→ ② 变异 mutate
  （killed / survived / planted / score）→ ③ 成立 hold（时间 / commit / ran hash）+ 覆盖文件 + 复核命令（可复制）。

**演示钩子**：`?state=error` 让数据加载失败一次 → 出现 Error 态与「重试」；点重试即恢复。
（Loading 态用延迟路由复现：脚本里 page.route 延迟 1.5s。）

## 目录

```
proofwall/
  DESIGN.md  A11Y.md  PERF.md  AUDIT.md  GATES.md      # 八件交付物的文档面
  scripts/
    build-data.mjs     # verify/ → public/data/ledger.json（ledger + red + mutation 解析、聚合同 repo 口径）
    verify-ui.mjs      # Playwright 43 项验收 + 截图 + axe
    check-contrast.mjs # tokens.css 对比度核算
    measure-perf.mjs   # 体积 + LCP/CLS
    verify-load.mjs    # 本地压测（20 并发 × 5s，errors=0 / p95≤100ms 门禁）→ evidence/load.json
    measure-inp.mjs    # INP 近似实测（Event Timing 最长交互）→ evidence/inp.json
  src/
    styles/tokens.css  # @theme 设计令牌（色彩 / 字体 / 字号 / 圆角 / 阴影 / 缓动 / 断点）——唯一视觉真值
    styles/global.css  # Tailwind v4 import + 基础层 + 背景 3 层 + 动效 keyframes + 组件类
    styles/fonts.css   # Fraunces 变量字体 @font-face（latin 子集，swap）
    lib/{types,format,filter}.ts
    components/ui/       # Button · Badge · Skeleton · CopyButton · Seal
    components/blocks/   # Hero · Tape · Stats · FilterBar · ProofList · ProofDetail · About · States
    App.tsx             # 状态机：loading / error / ready + 筛选 + 排序 + 抽屉
  evidence/             # 验收输出与截图
  public/data/ledger.json  # 生成物（114 行 + 聚合）
```

## 设计

**手工（账本）× 科技（仪表）**：暖纸底 + 墨字 + 朱砂一点；Fraunces + 宋体大标题；等宽证据行。
「证据线」是贯穿全页的那一个意想不到元素。完整方向、令牌理由、审计见 `DESIGN.md`；
无障碍 `A11Y.md`；性能 `PERF.md`；反 AI 审计 `AUDIT.md`；门禁勾选 `GATES.md`。

## 数据口径

- 杀死率主口径：111 份 mutation 报告求和 → 1446 / 3223 = 44.9%（含 1 份孤儿 `readme-locales` 报告，已退役行）。
- 独立测量口径：去掉 12 份 `measured together` 的重复报告 → 1434 / 2863 = 50.1%。
- 逐行 mutation 来自该 id 的 `verify/mutation/<id>.txt`（110 条 holds 一一对应）。

## 限制

- 数据是生成时间点的快照；`ledger.tsv` 变了要重跑 `npm run data`。
- 无深色主题；无人工读屏走查 / 真机；INP 未直接测（见 `PERF.md`、`A11Y.md` 的「限制」）。
- `verify:ui` / `verify:perf` / `verify:load` / `verify:inp` 需先 `npm run preview -- --port 4173`（默认 BASE 是 `http://localhost:4173/`，可用 `PROOFWALL_URL` 覆盖）。
- 本机若 `NODE_ENV=development`：`vite.config.ts` 在 build 时会把 `process.env.NODE_ENV` 钉成 `production`（否则会打包 dev 版 React，体积约 2×、StrictMode 双跑 effect）。
