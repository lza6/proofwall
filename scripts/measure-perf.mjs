// measure-perf.mjs — 性能预算实测：构建产物 gzip 体积 + 本地 preview 的 LCP / CLS。
// 用法: node scripts/measure-perf.mjs   （需先 npm run build && npm run preview）
import { chromium } from 'playwright'
import fs from 'node:fs'
import path from 'node:path'
import zlib from 'node:zlib'

const BASE = process.env.PROOFWALL_URL || 'http://localhost:4173/'
const assets = path.join('dist', 'assets')
const files = fs.readdirSync(assets)
const size = (f) => {
  const buf = fs.readFileSync(path.join(assets, f))
  return { file: f, raw: buf.length, gzip: zlib.gzipSync(buf).length }
}

const js = files.filter((f) => f.endsWith('.js')).map(size)
const css = files.filter((f) => f.endsWith('.css')).map(size)
const font = files.filter((f) => f.endsWith('.woff2')).map(size)
const sum = (a) => a.reduce((x, y) => x + y.gzip, 0)

console.log('== build assets ==')
for (const f of [...js, ...css, ...font]) {
  console.log(`${f.file}  raw ${(f.raw / 1024).toFixed(1)} KB · gzip ${(f.gzip / 1024).toFixed(1)} KB`)
}
console.log(`JS gzip total: ${(sum(js) / 1024).toFixed(1)} KB   (budget < 170 KB)`)
console.log(`CSS gzip total: ${(sum(css) / 1024).toFixed(1)} KB`)

const browser = await chromium.launch()
const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } })
const page = await ctx.newPage()
await page.addInitScript(() => {
  window.__lcp = 0
  window.__cls = 0
  new PerformanceObserver((list) => {
    for (const e of list.getEntries()) window.__lcp = Math.max(window.__lcp, e.startTime)
  }).observe({ type: 'largest-contentful-paint', buffered: true })
  new PerformanceObserver((list) => {
    for (const e of list.getEntries()) {
      if (!e.hadRecentInput) window.__cls += e.value
    }
  }).observe({ type: 'layout-shift', buffered: true })
})
await page.goto(BASE, { waitUntil: 'networkidle' })
await page.waitForTimeout(800)
const m = await page.evaluate(() => {
  const nav = performance.getEntriesByType('navigation')[0]
  const res = performance.getEntriesByType('resource')
  return {
    lcp: window.__lcp,
    cls: window.__cls,
    ttfb: nav ? nav.responseStart : null,
    dcl: nav ? nav.domContentLoadedEventEnd : null,
    load: nav ? nav.loadEventEnd : null,
    requests: res.length + 1,
  }
})
console.log('== runtime (localhost, chromium headless, 无节流) ==')
console.log(`LCP ${m.lcp.toFixed(0)} ms · CLS ${m.cls.toFixed(4)} · TTFB ${m.ttfb?.toFixed(0)} ms · DCL ${m.dcl?.toFixed(0)} ms · load ${m.load?.toFixed(0)} ms · requests ${m.requests}`)
await browser.close()
