// measure-inp.mjs — INP 近似实测：Chrome Event Timing API（interactionId>0 的事件时长，取最长）。
// 事件时长 <16ms 的条目按 Event Timing 规范不上报（durationThreshold 最小 16）→ 无条目 = 全部交互 <16ms。
// 用法: node scripts/measure-inp.mjs   （需先 npm run preview -- --port 4173）
import { chromium } from 'playwright'
import fs from 'node:fs'
import path from 'node:path'

const BASE = process.env.PROOFWALL_URL || 'http://localhost:4173/'
const OUT = process.env.PROOFWALL_OUT || 'evidence'

const browser = await chromium.launch()
const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } })
const page = await ctx.newPage()

await page.addInitScript(() => {
  window.__evt = []
  try {
    new PerformanceObserver((list) => {
      for (const e of list.getEntries()) {
        if (!e.interactionId) continue
        window.__evt.push({
          name: e.name,
          duration: Math.round(e.duration * 10) / 10,
          interactionId: e.interactionId,
        })
      }
    }).observe({ type: 'event', buffered: true, durationThreshold: 16 })
  } catch (err) {
    window.__evtErr = String(err)
  }
})

await page.goto(BASE, { waitUntil: 'networkidle' })
await page.waitForSelector('.proof-row')
await page.waitForTimeout(1600)

// 真实交互序列：输入搜索 → chip 筛选 → chip 复原 → 开抽屉 → Esc 关
await page.click('input[type=search]')
await page.keyboard.type('fin', { delay: 40 })
await page.waitForTimeout(120)
await page.click('button.chip:has-text("waived")')
await page.waitForTimeout(120)
await page.click('button.chip:has-text("全部")')
await page.waitForTimeout(120)
await page.locator('.proof-row').first().click()
await page.waitForTimeout(250)
await page.keyboard.press('Escape')
await page.waitForTimeout(200)

const { evt, err } = await page.evaluate(() => ({
  evt: window.__evt || [],
  err: window.__evtErr || null,
}))

const max = evt.reduce((a, e) => Math.max(a, e.duration), 0)
const result = {
  at: new Date().toISOString(),
  base: BASE,
  api: 'Event Timing (durationThreshold 16, interactionId>0)',
  interactionsReported: evt.length,
  events: evt,
  maxInteractionDurationMs: evt.length ? max : null,
  note: evt.length
    ? 'INP 近似 = 最长交互时长（实际 INP 取高百分位交互）'
    : '无 ≥16ms 的交互条目 → 全部交互 <16ms（INP 远低于 200ms 预算）',
  err,
}
fs.mkdirSync(OUT, { recursive: true })
fs.writeFileSync(path.join(OUT, 'inp.json'), JSON.stringify(result, null, 2) + '\n')
console.log(JSON.stringify(result, null, 2))

await browser.close()
const pass = (result.maxInteractionDurationMs ?? 0) < 200
console.log(pass ? 'INP BUDGET PASS (<200ms)' : 'INP BUDGET FAIL')
process.exit(pass ? 0 : 1)
