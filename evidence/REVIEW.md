# 独立审查记录 — 证明墙 PROOF WALL

审查者：只读独立子代理（reviewer），有罪推定；3 轮上限。裁决三选一：Request Changes / Needs Discussion / Approve。

## Round 1 — Request Changes

审 `Desktop/100x/proofwall`（初版，verify-ui 24/24、JS 153.3 KB gz 时点）。

### Critical（Blocking）
1. `scripts/build-data.mjs` — score 正则 `…caught.*?([\d.]+)%\.?$` 贪婪到行尾最后一个百分比：3 条带超时注记的报告
   pct 错位（checker-questions 显示 87.5 实为 98.2；mutate-edits 91.8→95.5；checker-model-errors 48.5→48.8），
   与同屏 `55 / 56 caught` 自相矛盾；pct 还驱动证据线 / Tape / 排序。
2. `src/App.tsx` — 真实错误（非 `?state=error`）时「重试」只 `setForceError(false)`，状态不变 → 不重发请求。
3. `scripts/measure-inp.mjs:51` — `window.__evt or []`（Python 语法混入 JS）→ 语法错误。

### Required
1. planted 正则只认 `N of M possible edits` → 47/110 条为 null（另两种写法 `N edits, every one…` / `N edits from the list you wrote.`）。
2. killed 正则要求数字后紧跟 `.` → 3 条 `killed 55 (6 by a timeout).` 为 null。
3. `failing` 只认 `^✖ ` → 55/110 份 FAIL-only red 的失败列表为空。
4. `--i: Math.min(i, 14)` 把 15+ 行钉在 `animation-delay: 980ms`（与 DESIGN 宣称相反，下半屏 ~1s 不可见）。
5. waived 的 `mutation === null` → rateOf NaN 比较恒 false → 排序夹在中间。
6. A11Y.md 的 Tab 顺序 / Esc 焦点归位宣称未实测（verify-ui 用的是 `.focus()` 强聚焦）。
7. 文档数字：截图 14→实际 11；ledger.json 176.9 KB→165.1 KiB；`evidence/perf.txt` 不存在；`evidence/load.txt` 不存在；lint 0 err / 1 warn 与实际不符。

### Suggestions（采纳）
slow 不复位；JSON 形状校验；硬编码 114/111/12（改从 totals 取）；verify-load/measure-inp 未进 package scripts；format.ts 注释 4–48px（实为 44px）；verify-ui 缺排序/关闭按钮/复制/焦点归位测试；Tape 用 `<section aria-label>`（换 `<div>`）。

### R1 修复
- score → `/^score\s+(\d+) of (\d+) caught/m` + pct 由 `scoreKilled/scoreRan` 算；三行 98.2 / 95.5 / 48.8，全表与 N/M 一致。
- `const [forceError…]` 删除：mount `loadData(initialForceError())`；`onRetry={() => void loadData(false)}`。
- `measure-inp.mjs` → `window.__evt || []`。
- planted `(?:\s+of\s+(\d+)\s+possible edits)?` 三写法；killed/survived/invalid `(\d+)` 不要求句点。
- failing：无 ✖ 时从 `FAIL ` 行取名（截到 `. ` 或 `: `）。
- `--i: i < 14 ? i : 0`；排序 `?? Infinity / -Infinity`。
- 焦点：`Dialog.Content onCloseAutoFocus → preventDefault + lastFocus.focus()`；verify-ui 实测 Tab 第一站 / Esc 后 activeElement / 关闭按钮 / 复制剪贴板。
- 文档全部对齐；verify-ui 24 → 40 项；新增 verify:load / verify:inp 脚本。
- 另修（审查未抓到）：`NODE_ENV=development` 导致 vite build 打包 dev React → `vite.config.ts` build 时钉 `production`：153.3 → 91.7 KB gz，fetch 2 → 1。

## Round 2 — Request Changes（无 Critical）

### Required
1. `workflow_status.md` 整份仍是旧版（24/24、load.txt、待执行），与「已更新」的说法不符。
2. `src/components/blocks/ProofDetail.tsx:112` — `planted {planted} of {possible}` 在 possible=null（47 条）时悬空 → `planted 1 of `。

### Suggestions（采纳）
FAIL-only 的 failing 名 = 断言 id 与标题重复（名=id 时不再填，failLine 兜底 → failing 空 55 条，名保留 55 条）；README 脚本目录补 verify-load/measure-inp；形状校验补 `kinds` 数组 + `rows[].covers` 数组；排序断言补「末 4 位全 = —」；Enter 用 `.focus()` 而非 Tab 走到（A11Y 文案已不宣称全 Tab 顺序）。

### R2 修复
- `workflow_status.md` 重写（43/43、load 3 轮、INP、R1/R2 记录、T0–T8 状态）。
- `possible != null ? \` of ${possible}\` : ''`。
- 上述四条 suggestion 全部落地；新增 3 条 verify-ui 断言 → **43/43**。

## Round 3 — Request Changes（无 Critical，仅文档）

审 R2 修复后。R2 的 2 条 Required + 4 条建议全部核实关闭（`failing` 空恰为 55 条 FAIL-only 且全有 `failLine`；`planted N` 不再悬空；形状校验含 kinds/covers；排序末尾 4 位 —；43/43）。**无 Critical**。剩 4 条文档数字（非阻塞级）：
README / policy / A11Y / CHANGELOG 仍写「40 项 / 40/40」；policy/CHANGELOG 的 LCP 写 0.27–0.38（应 0.39）；CHANGELOG 列了尚不存在的 REPORT.md；REVIEW.md 的 R3 节未回填。

### R3 修复
- 9 处字符串：40 项→43 项、40/40→43/43、0.27–0.38→0.27–0.39、A11Y 数据断言 6→7。
- 生成 `REPORT.md`；写回本文件 R3 节。

## Round 4 — Approve

审 R3 修复后（**无代码变更**）。R3 的 4 条文档项全部核实关闭（README / policy / A11Y / CHANGELOG → 43/43、43 项、LCP 0.27–0.39；`REPORT.md` 存在；`evidence/REVIEW.md` R3 已回填）；核对到新增证据 `evidence/online-ui/verify-ui.json`（total 43 / failed 0 / url 为 Pages 地址）与 `evidence/online.txt` 11/11。**无 Critical Issues、无 Required Changes**。
3 条 Suggestions（文档状态对齐）：REPORT.md T8 行与 workflow_status 对齐（已改）、REVIEW R4 回填（本节）、workflow_status A-07 回填（已改）。

**Verdict：Approve** —— 4 轮：R1 Request Changes → R2 Request Changes → R3 Request Changes（无 Critical，仅文档）→ R4 Approve。
