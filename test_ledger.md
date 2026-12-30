# test_ledger.md — 证明墙 PROOF WALL 测试台账

更新：2026-12-30。只记实际跑过的命令与结果。

| # | 命令 | 结果 | 证据 |
|---|---|---|---|
| T-01 | `npm run build`（tsc -b && vite build） | exit 0；JS 91.7 KB gz / CSS 7.2 KB gz / Fraunces 65.8 KB | `evidence/perf.txt` |
| T-02 | `node scripts/verify-ui.mjs` | **43/43 pass**（数据断言 7；axe 4 轮 0 violations；375px 无横滚；排序末位；焦点归位；复制；loading / error / 真实失败重试 / reduced-motion） | `evidence/verify-ui.json`、`evidence/*.png`（11 张） |
| T-03 | `node scripts/check-contrast.mjs` | **18/18 PASS** | `evidence/contrast.md` |
| T-04 | `node scripts/measure-perf.mjs` | LCP 0.27–0.39 s · CLS 0.0000–0.0004 · 请求 5–6 | `evidence/perf.txt` |
| T-05 | `node scripts/verify-load.mjs` ×3 | 20 并发 ×5s：0 errors 全过；p95 18.97 / 37.92 / 20.48 ms；QPS 1846 / 1054 / 1732 | `evidence/load.json` |
| T-06 | `node scripts/measure-inp.mjs` ×2 | 最长交互 96 → 72 ms（< 200 ms） | `evidence/inp.json` |
| T-07 | `npm run lint`（oxlint） | exit 0；0 error / 2 warning（set-state-in-effect ×2） | 本轮输出 |
| T-08 | `node scripts/build-data.mjs` | 114 rows / 110 mutation reports / 1446·3223 = 44.9% | `public/data/ledger.json` |
| T-09 | 数据一致性断言（verify-ui 内） | 聚合 114/110/4/110/110 · 44.9%/50.1% · reportCount 111 · togetherCount 12 · 三行 pct 98.2/95.5/48.8 · planted/killed 无 null · failing 空 55 条全有 failLine | `evidence/verify-ui.json` |
| T-10 | 独立审查（只读子代理） | R1 Request Changes → 修 → R2 Request Changes → 修 → R3 待复验 | `evidence/REVIEW.md` |
| T-11 | 线上验证（Pages） | 待执行 | `evidence/online.txt` |

## 失效示例

- 不设 mock 业务逻辑（本页无后端）——数据断言直接对 `public/data/ledger.json` 与源 `verify/` 的口径核。
- 不弱化断言：R1 修复时新增的断言（pct 三行、planted/killed 无 null、`--i` 0s、排序末 4 位 —、焦点归位、真实失败重试）只增不减。
