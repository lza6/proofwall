# 反 AI 美学审计 — 证明墙 PROOF WALL

> 自查表（1–5 分/项，总分 ≥16 过线）。命令可复跑：`rg -n "Inter|Roboto|Arial" src` 等。

| 维度 | 得分 | 证据 |
|---|---:|---|
| 字体 | 5 | 未用 Inter / Roboto / Arial（`rg` 0 命中）。display = **Fraunces**（自托管变量 400–700）+ 宋体（CJK 标题）；text = 系统 UI 字体；mono = 等宽。字重对比 400 对 650 / 600 —— 三级一眼可辨。 |
| 配色 | 5 | 未用 `#4F46E5`、无彩虹渐层（`rg` 0 命中）。结构 = 暖纸 50–950 中性阶 + 墨（主导）+ **朱砂**（唯一锐利点缀）+ 铜绿 / 赭石（语义）。背景 3 层：同色相渐层（0° 偏移）+ 2 处 radial 光晕（朱砂 / 铜绿）+ SVG 噪点 0.055。 |
| 布局 | 4 | 非对称分割 2 处：hero `2fr : 1fr`、读数带 `1fr : 2fr`；破容器：证据带左右各出血 6% → **112%** 宽；不是 12 栏卡片墙 —— 台账是 border-bottom 的行式列表（整行是按钮）。扣 1 分：台账段本身是规整列表，这是为可读性做的取舍。 |
| 动效 | 4 | 无 `transition: all`（0 命中）；每处动效有意图：入场 `fade-up` 720ms（落纸）、台账行 `row-in` 480ms + 70ms 错开（只前 14 行）、高影响时刻 1 枚「印章」`stamp-in` 520ms 带 6% 回弹；`prefers-reduced-motion: reduce` 全关（实测 animation: none）。扣 1 分：高影响时刻只有 1 枚印（规范上限本就是 1–2 处）。 |
| **总分** | **18** | 过线（≥16） |

## 逐条对照

- 字体：`rg -n "Inter|Roboto|Arial" src` → 0 命中；`src/styles/fonts.css` 只引 Fraunces；`--text-display--font-weight: 650`、`--text-title--font-weight: 600`（对正文 400）。
- 配色：`rg -n "4F46E5|4f46e5" src` → 0 命中；`tokens.css` 里 `--color-accent` 只有一个（朱砂），语义色只有 success / warning。
- 布局：`global.css` `.tape { margin-inline: calc(var(--bleed) * -1) }`（`--bleed: 6%`）；`App/Hero` 的 `lg:grid-cols-[2fr_1fr]`、`Stats` 的 `lg:grid-cols-[1fr_2fr]`。
- 动效：`global.css` 中所有 `transition:` 均显式列 `background-color / border-color / color` 等具名属性；`@media (prefers-reduced-motion: reduce)` 里 `animation: none !important; transition: none !important;`。
- 设计理由：所有动效 / 颜色 / 字体选择都附了一句「为什么」—— 见 `DESIGN.md` 末表与 `tokens.css` 注释。
