// verify-ui.mjs — Playwright 验收：数据断言、截图、axe、375px 横滚、交互（搜索/筛选/排序/详情/复制/错误态/重试/空态）、reduced-motion。
// 用法: node scripts/verify-ui.mjs   （需先 npm run build && npm run preview -- --port 4173）
import { chromium } from 'playwright'
import fs from 'node:fs'
import path from 'node:path'

const BASE = process.env.PROOFWALL_URL || 'http://localhost:4173/'
const OUT = process.env.PROOFWALL_OUT || 'evidence'
fs.mkdirSync(OUT, { recursive: true })

const results = []
const check = (name, pass, detail = '') => {
  results.push({ name, pass, detail })
  console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${detail ? ' — ' + detail : ''}`)
}

const AXE_TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa', 'best-practice']

async function runAxe(page, label) {
  await page.addScriptTag({ path: 'node_modules/axe-core/axe.min.js' })
  const res = await page.evaluate(async (tags) => {
    // eslint-disable-next-line no-undef
    const r = await window.axe.run(document, { runOnly: { type: 'tag', values: tags } })
    return {
      violations: r.violations.map((v) => ({
        id: v.id,
        impact: v.impact,
        nodes: v.nodes.length,
        target: v.nodes[0]?.target?.join(' '),
      })),
      passes: r.passes.length,
    }
  }, AXE_TAGS)
  check(`axe: 0 violations (${label})`, res.violations.length === 0, JSON.stringify(res.violations))
  return res
}

// ———————— 数据断言（直接对 ledger.json 核，防御回归） ————————
{
  const data = await (await fetch(BASE + 'data/ledger.json')).json()
  const t = data.totals
  check(
    'data: totals 114/110/4 · red 110 · mutation 110',
    t.rows === 114 && t.holds === 110 && t.waived === 4 && t.red === 110 && t.mutationReports === 110,
    JSON.stringify({ rows: t.rows, holds: t.holds, waived: t.waived, red: t.red, mr: t.mutationReports }),
  )
  check(
    'data: 杀死率 1446/3223 = 44.9% · 独立 1434/2863 = 50.1%',
    t.killed === 1446 && t.ran === 3223 && t.catchRate === 44.9 && t.independentKilled === 1434 && t.independentRan === 2863 && t.independentRate === 50.1,
    JSON.stringify({ k: t.killed, r: t.ran, c: t.catchRate, ik: t.independentKilled, ir: t.independentRan, ic: t.independentRate }),
  )
  check('data: reportCount 111 · togetherCount 12', t.reportCount === 111 && t.togetherCount === 12)

  const byId = Object.fromEntries(data.rows.map((r) => [r.id, r]))
  check(
    'data: 带超时注记的三行 pct 由 N/M 算（98.2 / 95.5 / 48.8）',
    byId['checker-questions'].mutation.pct === 98.2 &&
      byId['mutate-edits'].mutation.pct === 95.5 &&
      byId['checker-model-errors'].mutation.pct === 48.8,
    JSON.stringify({
      a: byId['checker-questions'].mutation.pct,
      b: byId['mutate-edits'].mutation.pct,
      c: byId['checker-model-errors'].mutation.pct,
    }),
  )
  const mutRows = data.rows.filter((r) => r.mutation)
  check(
    'data: planted / killed 无 null',
    mutRows.every((r) => r.mutation.planted != null && r.mutation.killed != null),
  )
  check(
    'data: 110 条 red 全有 FAIL 行（failLine）',
    data.rows.filter((r) => r.red).every((r) => r.red.failLine.startsWith('FAIL ')),
  )
  check(
    'data: failing 空 = 55 条 FAIL-only（名=id 已剔除），全部有 failLine 兜底',
    data.rows.filter((r) => r.red && r.red.failing.length === 0).length === 55 &&
      data.rows
        .filter((r) => r.red && r.red.failing.length === 0)
        .every((r) => r.red.failLine.startsWith('FAIL ')),
  )
}

const browser = await chromium.launch()

// ———————— desktop 1440 ————————
{
  const ctx = await browser.newContext({
    viewport: { width: 1440, height: 900 },
    permissions: ['clipboard-read', 'clipboard-write'],
  })
  const page = await ctx.newPage()
  const consoleErrors = []
  page.on('console', (m) => {
    if (m.type() === 'error') consoleErrors.push(m.text())
  })
  page.on('pageerror', (e) => consoleErrors.push(String(e)))

  await page.goto(BASE, { waitUntil: 'networkidle' })
  await page.waitForSelector('.proof-row')
  await page.waitForTimeout(1700) // 等入场动画（最多 14×70ms + 480ms）落定，截图与 axe 都在静帧上量

  check('desktop: 114 行渲染', (await page.locator('.proof-row').count()) === 114)
  check('desktop: h1 = 证明墙', (await page.locator('h1').innerText()).trim() === '证明墙')
  check(
    'desktop: 无障碍名称 — 首行按钮含 id',
    (await page.locator('.proof-row').first().innerText()).includes('msg-precondition'),
  )

  // Tab 第一站 = skip link
  await page.keyboard.press('Tab')
  const firstTab = await page.evaluate(() => document.activeElement?.textContent?.trim() || '')
  check('Tab 第一站 = skip link', firstTab.includes('跳到主内容'), firstTab)
  await page.evaluate(() => document.activeElement instanceof HTMLElement && document.activeElement.blur())

  // 行 15+ 的 animation-delay 必须是 0（只有前 14 行错开）
  const delayLast = await page.evaluate(() => {
    const rows = [...document.querySelectorAll('.proof-row')]
    return getComputedStyle(rows[rows.length - 1]).animationDelay
  })
  check('行 15+ animation-delay = 0s', delayLast === '0s', delayLast)

  await page.screenshot({ path: path.join(OUT, 'desktop-1440-hero.png') })
  await page.screenshot({ path: path.join(OUT, 'desktop-1440-full.png'), fullPage: true })
  await page.locator('#wall').scrollIntoViewIfNeeded()
  await page.waitForTimeout(250)
  await page.screenshot({ path: path.join(OUT, 'desktop-1440-wall.png') })
  await page.evaluate(() => window.scrollTo(0, 0))

  await runAxe(page, 'desktop')

  // 搜索
  await page.fill('input[type=search]', 'finish')
  const afterSearch = await page.locator('.proof-row').count()
  check('搜索 finish 有命中且少于 114', afterSearch > 0 && afterSearch < 114, `rows=${afterSearch}`)
  await page.fill('input[type=search]', 'zzzz-no-such-thing')
  check('空态出现', (await page.locator('text=没有命中的断言').count()) > 0)
  await page.screenshot({ path: path.join(OUT, 'desktop-empty.png') })
  await page.click('text=清除搜索与筛选')
  check('空态主行动 → 回到 114 行', (await page.locator('.proof-row').count()) === 114)

  // kind chips
  await page.click('button.chip:has-text("waived")')
  check('waived 筛选 → 4 行', (await page.locator('.proof-row').count()) === 4)
  await page.click('button.chip:has-text("全部")')
  check('全部 → 114 行', (await page.locator('.proof-row').count()) === 114)

  // 排序：无 mutation 的 waived 行必须排在末位（不是夹在中间）
  const pctList = () =>
    page.evaluate(() =>
      [...document.querySelectorAll('.proof-row')].map(
        (el) => el.querySelector('.nums')?.textContent?.trim() || '',
      ),
    )
  await page.selectOption('select', 'rate-asc')
  const asc = await pctList()
  check(
    'rate-asc: 首行有值、末行 = —（waived 排末）',
    asc[0] !== '—' && asc[asc.length - 1] === '—',
    `${asc[0]} … ${asc[asc.length - 1]}`,
  )
  check(
    'rate-asc: 末 4 位全是 —（4 条 waived 都在末位）',
    asc.slice(-4).every((x) => x === '—'),
    JSON.stringify(asc.slice(-4)),
  )
  await page.selectOption('select', 'rate-desc')
  const desc = await pctList()
  check(
    'rate-desc: 首行有值、末行 = —（waived 排末）',
    desc[0] !== '—' && desc[desc.length - 1] === '—',
    `${desc[0]} … ${desc[desc.length - 1]}`,
  )
  check(
    'rate-desc: 末 4 位全是 —（4 条 waived 都在末位）',
    desc.slice(-4).every((x) => x === '—'),
    JSON.stringify(desc.slice(-4)),
  )
  await page.selectOption('select', 'ledger')

  // 详情抽屉
  await page.locator('.proof-row').first().click()
  const dialog = page.locator('[role="dialog"]')
  await dialog.waitFor()
  check('详情抽屉打开', (await dialog.count()) === 1)
  check('抽屉里有 证明链', (await dialog.innerText()).includes('先败'))
  await page.waitForTimeout(900) // 等印章落定（stamp-in 520ms + 140ms 延迟）
  await page.screenshot({ path: path.join(OUT, 'desktop-detail.png') })
  await runAxe(page, 'desktop + drawer')

  // 复制命令（剪贴板已授权）
  await page.locator('[role="dialog"] button:has-text("复制命令")').click()
  await page.waitForTimeout(200)
  check('复制命令 → 已复制', (await page.locator('[role="dialog"] button:has-text("已复制")').count()) > 0)
  const clip = await page.evaluate(() => navigator.clipboard.readText().then((t) => t.slice(0, 20)).catch(() => ''))
  check('剪贴板内容 = 复核命令开头', clip.includes('X100_FAST=1'), clip)

  await page.keyboard.press('Escape')
  await page.waitForTimeout(250)
  check('Esc 关闭抽屉', (await page.locator('[role="dialog"]').count()) === 0)

  // Esc 之后焦点回到触发按钮
  const focusBack = await page.evaluate(() => ({
    popup: document.activeElement?.getAttribute?.('aria-haspopup') || '',
    cls: String(document.activeElement?.className || '').slice(0, 40),
  }))
  check('Esc 后焦点回触发按钮', focusBack.popup === 'dialog', JSON.stringify(focusBack))

  // 关闭按钮也能关
  await page.locator('.proof-row').first().click()
  await dialog.waitFor()
  await page.locator('[role="dialog"] button:has-text("关闭")').click()
  await page.waitForTimeout(250)
  check('关闭按钮关闭抽屉', (await page.locator('[role="dialog"]').count()) === 0)

  // 键盘：对首行按 Enter 打开
  await page.locator('.proof-row').first().focus()
  await page.keyboard.press('Enter')
  await dialog.waitFor()
  check('键盘 Enter 打开详情', (await dialog.count()) === 1)
  await page.keyboard.press('Escape')

  check('desktop: 无 console error', consoleErrors.length === 0, consoleErrors.join(' | ').slice(0, 300))
  await ctx.close()
}

// ———————— 375px 移动端 ————————
{
  const ctx = await browser.newContext({ viewport: { width: 375, height: 812 } })
  const page = await ctx.newPage()
  await page.goto(BASE, { waitUntil: 'networkidle' })
  await page.waitForSelector('.proof-row')
  await page.waitForTimeout(1700)

  const overflow = await page.evaluate(() => ({
    sw: document.documentElement.scrollWidth,
    cw: document.documentElement.clientWidth,
    bw: document.body.scrollWidth,
  }))
  check('375px: 无横向滚动', overflow.sw <= overflow.cw, JSON.stringify(overflow))
  await page.screenshot({ path: path.join(OUT, 'mobile-375-top.png') })
  await page.screenshot({ path: path.join(OUT, 'mobile-375-full.png'), fullPage: true })
  await runAxe(page, 'mobile 375')

  await page.locator('.proof-row').first().click()
  await page.locator('[role="dialog"]').waitFor()
  const drawerW = await page.evaluate(
    () => document.querySelector('[role="dialog"]').getBoundingClientRect().width,
  )
  check('375px: 抽屉不超屏宽', drawerW <= 375, `w=${drawerW}`)
  await page.screenshot({ path: path.join(OUT, 'mobile-375-detail.png') })
  await ctx.close()
}

// ———————— Loading 态（延迟数据请求看骨架） ————————
{
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } })
  const page = await ctx.newPage()
  await page.route('**/data/ledger.json', async (route) => {
    await new Promise((r) => setTimeout(r, 1500))
    await route.continue()
  })
  await page.goto(BASE, { waitUntil: 'domcontentloaded' })
  await page.waitForSelector('.skeleton')
  check('loading: 骨架屏出现', (await page.locator('.skeleton').count()) > 0)
  await page.screenshot({ path: path.join(OUT, 'desktop-loading.png') })
  await page.waitForSelector('.proof-row')
  check('loading → ready 回来 114 行', (await page.locator('.proof-row').count()) === 114)
  await ctx.close()
}

// ———————— Error 态 + 重试恢复 ————————
{
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } })
  const page = await ctx.newPage()
  await page.goto(BASE + '?state=error', { waitUntil: 'networkidle' })
  await page.waitForSelector('[role="alert"]')
  check('error: 报错面板出现', (await page.locator('[role="alert"]').count()) === 1)
  await page.screenshot({ path: path.join(OUT, 'desktop-error.png') })
  await runAxe(page, 'error state')
  await page.click('[role="alert"] button:has-text("重试")')
  await page.waitForSelector('.proof-row', { timeout: 5000 })
  check('重试 → 恢复 114 行', (await page.locator('.proof-row').count()) === 114)
  await ctx.close()
}

// ———————— Error 态：真实失败（非 ?state=error）+ 重试重发请求 ————————
{
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } })
  const page = await ctx.newPage()
  let failNext = true
  await page.route('**/data/ledger.json', async (route) => {
    if (failNext) {
      failNext = false
      await route.fulfill({ status: 500, body: 'boom' })
    } else {
      await route.continue()
    }
  })
  await page.goto(BASE, { waitUntil: 'networkidle' })
  await page.waitForSelector('[role="alert"]')
  check('真实失败：Error 态出现', (await page.locator('[role="alert"]').count()) === 1)
  await page.click('[role="alert"] button:has-text("重试")')
  await page.waitForSelector('.proof-row', { timeout: 5000 })
  check('真实失败后重试 → 重新请求并恢复', (await page.locator('.proof-row').count()) === 114)
  await ctx.close()
}

// ———————— reduced-motion ————————
{
  const ctx = await browser.newContext({
    viewport: { width: 1440, height: 900 },
    reducedMotion: 'reduce',
  })
  const page = await ctx.newPage()
  await page.goto(BASE, { waitUntil: 'networkidle' })
  await page.waitForSelector('.proof-row')
  const rowAnim = await page.evaluate(() => {
    const el = document.querySelector('.proof-row')
    const cs = getComputedStyle(el)
    return { opacity: cs.opacity, anim: cs.animationName, transform: cs.transform }
  })
  check(
    'reduced-motion: 行直接可见（无动画）',
    rowAnim.anim === 'none' && rowAnim.opacity === '1',
    JSON.stringify(rowAnim),
  )
  await page.screenshot({ path: path.join(OUT, 'desktop-reduced-motion.png') })
  await ctx.close()
}

await browser.close()
const failed = results.filter((r) => !r.pass)
fs.writeFileSync(
  path.join(OUT, 'verify-ui.json'),
  JSON.stringify({ url: BASE, at: new Date().toISOString(), total: results.length, failed: failed.length, results }, null, 2),
)
console.log(`\n${results.length - failed.length}/${results.length} passed`)
process.exit(failed.length ? 1 : 0)
