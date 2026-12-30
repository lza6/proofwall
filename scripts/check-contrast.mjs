// check-contrast.mjs — 从 tokens.css 读色值，核算关键配对的 WCAG 对比度（AA 门槛）。
// 用法: node scripts/check-contrast.mjs
import fs from 'node:fs'

const css = fs.readFileSync('src/styles/tokens.css', 'utf8')
const token = (name) => {
  const m = css.match(new RegExp(`--color-${name}:\\s*(#[0-9a-fA-F]{6})`))
  if (!m) throw new Error(`token not found: ${name}`)
  return m[1]
}

const luminance = (hex) => {
  const c = hex.replace('#', '')
  const [r, g, b] = [0, 2, 4].map((i) => {
    const v = parseInt(c.slice(i, i + 2), 16) / 255
    return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4)
  })
  return 0.2126 * r + 0.7152 * g + 0.0722 * b
}
const ratio = (a, b) => {
  const [l1, l2] = [luminance(a), luminance(b)].sort((x, y) => y - x)
  return (l1 + 0.05) / (l2 + 0.05)
}

// [前景, 背景, 最低要求, 用途]
const pairs = [
  ['ink', 'paper-50', 4.5, '正文 / 标题'],
  ['ink-soft', 'paper-50', 4.5, '次级文字'],
  ['mute', 'paper-50', 4.5, '弱化说明'],
  ['accent', 'paper-50', 4.5, '链接与强调数字'],
  ['success', 'paper-50', 4.5, 'HOLD 状态字'],
  ['warning', 'paper-50', 4.5, 'WAIVED 状态字'],
  ['paper-50', 'accent', 4.5, '主按钮（实底）'],
  ['paper-50', 'accent-deep', 4.5, '主按钮 hover'],
  ['paper-50', 'ink', 4.5, 'chip 选中'],
  ['ink-soft', 'paper-100', 4.5, '中性 Badge'],
  ['mute', 'paper-100', 4.5, 'Disabled 按钮文字（≥3:1 义）'],
  ['accent-deep', 'accent-tint', 4.5, '强调 Badge'],
  ['success', 'success-tint', 4.5, '成功 Badge'],
  ['warning', 'warning-tint', 4.5, '警示 Badge'],
  ['ink', 'paper-50', 3, 'focus ring（非文字 3:1）'],
  ['accent', 'paper-50', 3, 'accent 非文字'],
  ['paper-50', 'accent', 3, '朱砂印（装饰）'],
  ['faint', 'paper-50', 1.0, '装饰线（不承载文字，豁免）'],
]

let fail = 0
const lines = []
lines.push('| 前景 | 背景 | 对比度 | 要求 | 判定 | 用途 |')
lines.push('|---|---|---:|---:|---|---|')
for (const [fg, bg, min, use] of pairs) {
  const r = ratio(token(fg), token(bg))
  const pass = r >= min
  if (!pass) fail++
  lines.push(`| --color-${fg} | --color-${bg} | ${r.toFixed(2)}:1 | ${min}:1 | ${pass ? 'PASS' : 'FAIL'} | ${use} |`)
}
console.log(lines.join('\n'))
console.log(`\n${pairs.length - fail}/${pairs.length} pairs pass`)
process.exit(fail ? 1 : 0)
